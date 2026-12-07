package com.yashwanth.librarymanagement.modules.inventoryaudit.service.impl;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.repository.LibraryBranchRepository;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.CreateInventoryAuditRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.ScanInventoryItemRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.StockAdjustmentRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.UpdateInventoryAuditRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryAuditReportResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryAuditResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryDiscrepancyResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.PagedInventoryAuditResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.StockAdjustmentResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditAssignment;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditType;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.DiscrepancySeverity;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.DiscrepancyType;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAudit;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAuditItem;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryDiscrepancy;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.StockAdjustment;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.VerificationStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.exception.InventoryAuditNotFoundException;
import com.yashwanth.librarymanagement.modules.inventoryaudit.exception.InvalidInventoryAuditException;
import com.yashwanth.librarymanagement.modules.inventoryaudit.mapper.InventoryAuditMapper;
import com.yashwanth.librarymanagement.modules.inventoryaudit.repository.InventoryAuditItemRepository;
import com.yashwanth.librarymanagement.modules.inventoryaudit.repository.InventoryAuditRepository;
import com.yashwanth.librarymanagement.modules.inventoryaudit.repository.InventoryDiscrepancyRepository;
import com.yashwanth.librarymanagement.modules.inventoryaudit.repository.StockAdjustmentRepository;
import com.yashwanth.librarymanagement.modules.inventoryaudit.service.InventoryAuditService;
import com.yashwanth.librarymanagement.modules.inventoryaudit.specification.InventoryAuditSpecifications;
import com.yashwanth.librarymanagement.modules.inventoryaudit.util.InventoryAuditNumberGenerator;
import com.yashwanth.librarymanagement.modules.inventoryaudit.validator.InventoryAuditValidator;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class InventoryAuditServiceImpl implements InventoryAuditService {
    private static final Set<AuditStatus> ACTIVE_STATUSES = Set.of(AuditStatus.PLANNED, AuditStatus.IN_PROGRESS, AuditStatus.PAUSED);

    private final InventoryAuditRepository auditRepository;
    private final InventoryAuditItemRepository itemRepository;
    private final InventoryDiscrepancyRepository discrepancyRepository;
    private final StockAdjustmentRepository adjustmentRepository;
    private final BookCopyRepository bookCopyRepository;
    private final LibraryBranchRepository branchRepository;
    private final AuthUserRepository userRepository;
    private final InventoryAuditMapper mapper;
    private final InventoryAuditValidator validator;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    public InventoryAuditResponse create(CreateInventoryAuditRequest request, String actor) {
        if (auditRepository.existsByBranchIdAndAuditStatusIn(request.branchId(), ACTIVE_STATUSES)) {
            throw new InvalidInventoryAuditException("Only one active audit is allowed per branch");
        }
        LibraryBranch branch = branchRepository.findById(request.branchId())
                .orElseThrow(() -> new InventoryAuditNotFoundException("Branch not found"));
        InventoryAudit audit = InventoryAudit.builder().auditNumber(uniqueAuditNumber()).branch(branch)
                .auditName(request.auditName()).auditType(request.auditType()).auditStatus(AuditStatus.PLANNED)
                .scheduledDate(request.scheduledDate()).remarks(request.remarks()).createdBy(actor).build();
        bookCopyRepository.findByBranchIdAndDeletedFalse(branch.getId()).forEach(copy -> audit.addItem(toItem(copy)));
        if (request.assignedUserIds() != null) {
            request.assignedUserIds().stream().map(this::user).forEach(user -> audit.getAssignments()
                    .add(AuditAssignment.builder().audit(audit).assignedUser(user).build()));
        }
        InventoryAudit saved = auditRepository.save(audit);
        audit("INVENTORY_AUDIT_CREATED", saved.getId(), actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedInventoryAuditResponse search(String query, UUID branchId, AuditStatus status, AuditType type,
            LocalDate from, LocalDate to, Pageable pageable) {
        var page = auditRepository.findAll(InventoryAuditSpecifications.search(query, branchId, status, type, from, to), pageable);
        return new PagedInventoryAuditResponse(page.getContent().stream().map(mapper::toResponse).toList(),
                page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }

    @Override @Transactional(readOnly = true)
    public InventoryAuditResponse get(UUID id) { return mapper.toResponse(find(id)); }

    @Override
    public InventoryAuditResponse update(UUID id, UpdateInventoryAuditRequest request, String actor) {
        InventoryAudit audit = find(id);
        validator.requirePlanned(audit);
        audit.setBranch(branchRepository.findById(request.branchId()).orElseThrow(() -> new InventoryAuditNotFoundException("Branch not found")));
        audit.setAuditName(request.auditName());
        audit.setAuditType(request.auditType());
        audit.setScheduledDate(request.scheduledDate());
        audit.setRemarks(request.remarks());
        audit("INVENTORY_AUDIT_UPDATED", id, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(audit);
    }

    @Override
    public void delete(UUID id, String actor) {
        InventoryAudit audit = find(id);
        validator.requirePlanned(audit);
        audit.setAuditStatus(AuditStatus.CANCELLED);
        audit("INVENTORY_AUDIT_CANCELLED", id, actor, AuditSeverity.HIGH);
    }

    @Override
    public InventoryAuditResponse start(UUID id, String actor) {
        InventoryAudit audit = find(id);
        validator.requirePlanned(audit);
        validator.validateStartDate(audit);
        audit.setAuditStatus(AuditStatus.IN_PROGRESS);
        audit.setStartedDate(Instant.now());
        audit("INVENTORY_AUDIT_STARTED", id, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(audit);
    }

    @Override
    public InventoryAuditResponse pause(UUID id, String actor) {
        InventoryAudit audit = find(id);
        validator.requireInProgress(audit);
        audit.setAuditStatus(AuditStatus.PAUSED);
        audit("INVENTORY_AUDIT_PAUSED", id, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(audit);
    }

    @Override
    public InventoryAuditResponse resume(UUID id, String actor) {
        InventoryAudit audit = find(id);
        if (audit.getAuditStatus() != AuditStatus.PAUSED) throw new InvalidInventoryAuditException("Only paused audits can resume");
        audit.setAuditStatus(AuditStatus.IN_PROGRESS);
        audit("INVENTORY_AUDIT_RESUMED", id, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(audit);
    }

    @Override
    public InventoryAuditResponse complete(UUID id, String actor) {
        InventoryAudit audit = find(id);
        validator.requireInProgress(audit);
        audit.getItems().stream().filter(item -> item.getVerificationStatus() == VerificationStatus.NOT_VERIFIED)
                .forEach(item -> {
                    item.setVerificationStatus(VerificationStatus.MISSING);
                    addDiscrepancy(audit, item.getBookCopy(), DiscrepancyType.MISSING, "Present", "Missing", DiscrepancySeverity.HIGH);
                });
        audit.setAuditStatus(AuditStatus.COMPLETED);
        audit.setCompletedDate(Instant.now());
        audit("INVENTORY_AUDIT_COMPLETED", id, actor, AuditSeverity.HIGH);
        return mapper.toResponse(audit);
    }

    @Override
    public InventoryAuditResponse approve(UUID id, String actor) {
        InventoryAudit audit = find(id);
        validator.requireCompleted(audit);
        audit.setAuditStatus(AuditStatus.APPROVED);
        audit.setApprovedBy(actor);
        audit("INVENTORY_AUDIT_APPROVED", id, actor, AuditSeverity.HIGH);
        return mapper.toResponse(audit);
    }

    @Override
    public InventoryAuditResponse scan(UUID id, ScanInventoryItemRequest request, String actor) {
        InventoryAudit audit = find(id);
        validator.requireInProgress(audit);
        InventoryAuditItem item = itemRepository.findByAuditIdAndBarcodeIgnoreCase(id, request.barcode())
                .orElseThrow(() -> new InventoryAuditNotFoundException("Scanned barcode is not part of this audit"));
        item.setActualLocation(request.actualLocation());
        item.setRfidTag(request.rfidTag() == null ? item.getRfidTag() : request.rfidTag());
        BookCondition condition = request.physicalCondition() == null ? item.getBookCopy().getCondition() : request.physicalCondition();
        item.setPhysicalCondition(condition);
        item.setRemarks(request.remarks());
        item.setVerificationStatus(resolveStatus(item, condition, request.actualLocation()));
        if (item.getVerificationStatus() == VerificationStatus.MISPLACED) {
            addDiscrepancy(audit, item.getBookCopy(), DiscrepancyType.LOCATION_MISMATCH, item.getExpectedLocation(), request.actualLocation(), DiscrepancySeverity.MEDIUM);
        }
        if (item.getVerificationStatus() == VerificationStatus.DAMAGED) {
            addDiscrepancy(audit, item.getBookCopy(), DiscrepancyType.DAMAGED, item.getBookCopy().getCondition().name(), condition.name(), DiscrepancySeverity.HIGH);
        }
        audit("INVENTORY_BOOK_VERIFIED", id, actor, item.getVerificationStatus() == VerificationStatus.VERIFIED ? AuditSeverity.INFO : AuditSeverity.HIGH);
        return mapper.toResponse(audit);
    }

    @Override
    public StockAdjustmentResponse adjust(UUID id, StockAdjustmentRequest request, String actor) {
        InventoryAudit audit = find(id);
        if (audit.getAuditStatus() != AuditStatus.COMPLETED && audit.getAuditStatus() != AuditStatus.APPROVED) {
            throw new InvalidInventoryAuditException("Stock adjustment requires completed or approved audit");
        }
        BookCopy copy = bookCopyRepository.findById(request.bookCopyId())
                .orElseThrow(() -> new InventoryAuditNotFoundException("Book copy not found"));
        InventoryStatus oldStatus = copy.getStatus();
        validator.validateAdjustmentStatus(oldStatus, request.newStatus());
        copy.setStatus(request.newStatus());
        copy.setUpdatedBy(actor);
        StockAdjustment adjustment = adjustmentRepository.save(StockAdjustment.builder().audit(audit).bookCopy(copy)
                .adjustmentReason(request.adjustmentReason()).oldStatus(oldStatus).newStatus(request.newStatus())
                .adjustedBy(actor).remarks(request.remarks()).build());
        audit("INVENTORY_STOCK_ADJUSTED", id, actor, AuditSeverity.HIGH);
        return mapper.toResponse(adjustment);
    }

    @Override @Transactional(readOnly = true)
    public List<InventoryDiscrepancyResponse> discrepancies(UUID id) {
        return discrepancyRepository.findByAuditId(id).stream().map(mapper::toResponse).toList();
    }

    @Override @Transactional(readOnly = true)
    public InventoryAuditReportResponse report() {
        return new InventoryAuditReportResponse(auditRepository.count(), auditRepository.countByAuditStatus(AuditStatus.COMPLETED),
                discrepancyRepository.countByDiscrepancyType(DiscrepancyType.MISSING),
                discrepancyRepository.countByDiscrepancyType(DiscrepancyType.LOCATION_MISMATCH),
                discrepancyRepository.countByDiscrepancyType(DiscrepancyType.DAMAGED),
                discrepancyRepository.countByDiscrepancyType(DiscrepancyType.DUPLICATE),
                adjustmentRepository.count());
    }

    private InventoryAudit find(UUID id) {
        return auditRepository.findById(id).orElseThrow(() -> new InventoryAuditNotFoundException("Inventory audit not found"));
    }

    private AuthUser user(UUID id) {
        return userRepository.findById(id).orElseThrow(() -> new InventoryAuditNotFoundException("Assigned user not found"));
    }

    private InventoryAuditItem toItem(BookCopy copy) {
        String expected = String.join("/", copy.getShelf() == null ? "" : copy.getShelf(), copy.getRack() == null ? "" : copy.getRack()).replaceAll("^/|/$", "");
        return InventoryAuditItem.builder().bookCopy(copy).book(copy.getBook()).isbn(copy.getBook().getIsbn13())
                .accessionNumber(copy.getInventoryNumber()).expectedLocation(expected).barcode(copy.getBarcode())
                .rfidTag(copy.getRfidTag()).physicalCondition(copy.getCondition()).verificationStatus(VerificationStatus.NOT_VERIFIED).build();
    }

    private VerificationStatus resolveStatus(InventoryAuditItem item, BookCondition condition, String actualLocation) {
        if (condition == BookCondition.DAMAGED || item.getBookCopy().getStatus() == InventoryStatus.DAMAGED) return VerificationStatus.DAMAGED;
        if (actualLocation != null && !actualLocation.isBlank() && !actualLocation.equalsIgnoreCase(item.getExpectedLocation())) return VerificationStatus.MISPLACED;
        return VerificationStatus.VERIFIED;
    }

    private void addDiscrepancy(InventoryAudit audit, BookCopy copy, DiscrepancyType type, String expected, String actual, DiscrepancySeverity severity) {
        audit.addDiscrepancy(InventoryDiscrepancy.builder().bookCopy(copy).discrepancyType(type).expectedValue(expected)
                .actualValue(actual).severity(severity).resolved(false).build());
    }

    private String uniqueAuditNumber() {
        String number;
        do { number = InventoryAuditNumberGenerator.auditNumber(); } while (auditRepository.existsByAuditNumberIgnoreCase(number));
        return number;
    }

    private void audit(String action, UUID id, String actor, AuditSeverity severity) {
        eventPublisher.publishEvent(AuditEvent.builder().eventType(AuditEventType.SYSTEM_EVENT).action(action)
                .moduleName("INVENTORY_AUDIT").entityName("InventoryAudit").entityId(id == null ? null : id.toString())
                .username(actor).severity(severity).remarks("Inventory audit workflow event").build());
    }
}
