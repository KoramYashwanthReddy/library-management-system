package com.yashwanth.librarymanagement.modules.branch.service.impl;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;
import com.yashwanth.librarymanagement.modules.asset.repository.DigitalAssetRepository;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.branch.dto.request.CreateBranchRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.request.TransferInventoryRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.request.UpdateBranchRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.response.BranchResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.BranchStatisticsResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.InventoryTransferResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.PagedBranchResponse;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchType;
import com.yashwanth.librarymanagement.modules.branch.entity.InventoryTransfer;
import com.yashwanth.librarymanagement.modules.branch.entity.InventoryTransferStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.exception.BranchDeletionException;
import com.yashwanth.librarymanagement.modules.branch.exception.BranchNotFoundException;
import com.yashwanth.librarymanagement.modules.branch.exception.DuplicateBranchCodeException;
import com.yashwanth.librarymanagement.modules.branch.exception.InventoryTransferException;
import com.yashwanth.librarymanagement.modules.branch.mapper.LibraryBranchMapper;
import com.yashwanth.librarymanagement.modules.branch.repository.InventoryTransferRepository;
import com.yashwanth.librarymanagement.modules.branch.repository.LibraryBranchRepository;
import com.yashwanth.librarymanagement.modules.branch.service.LibraryBranchService;
import com.yashwanth.librarymanagement.modules.branch.specification.LibraryBranchSpecifications;
import com.yashwanth.librarymanagement.modules.branch.util.BranchCodeNormalizer;
import com.yashwanth.librarymanagement.modules.branch.util.TransferNumberGenerator;
import com.yashwanth.librarymanagement.modules.branch.validator.LibraryBranchValidator;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import com.yashwanth.librarymanagement.modules.reservation.repository.ReservationRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class LibraryBranchServiceImpl implements LibraryBranchService {
    private static final Set<CirculationStatus> ACTIVE_CIRCULATION = Set.of(CirculationStatus.ISSUED, CirculationStatus.OVERDUE,
            CirculationStatus.RENEWED);
    private static final Set<InventoryTransferStatus> ACTIVE_TRANSFERS = Set.of(InventoryTransferStatus.REQUESTED,
            InventoryTransferStatus.APPROVED, InventoryTransferStatus.DISPATCHED, InventoryTransferStatus.IN_TRANSIT);

    private final LibraryBranchRepository branchRepository;
    private final InventoryTransferRepository transferRepository;
    private final BookCopyRepository bookCopyRepository;
    private final MemberRepository memberRepository;
    private final AuthUserRepository authUserRepository;
    private final CirculationTransactionRepository circulationRepository;
    private final ReservationRepository reservationRepository;
    private final DigitalAssetRepository assetRepository;
    private final LibraryBranchMapper mapper;
    private final LibraryBranchValidator validator;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public BranchResponse create(CreateBranchRequest request, String actor) {
        String branchCode = BranchCodeNormalizer.normalize(request.branchCode());
        validator.validateTimezone(request.timezone());
        if (branchRepository.existsByBranchCodeIgnoreCaseAndDeletedFalse(branchCode)) {
            throw new DuplicateBranchCodeException(branchCode);
        }
        LibraryBranch parent = resolveBranch(request.parentBranchId());
        validator.validateParent(null, parent);
        LibraryBranch branch = LibraryBranch.builder()
                .branchCode(branchCode)
                .branchName(request.branchName().trim())
                .shortName(request.shortName())
                .branchType(request.branchType())
                .parentBranch(parent)
                .email(request.email())
                .phone(request.phone())
                .website(request.website())
                .addressLine1(request.addressLine1())
                .addressLine2(request.addressLine2())
                .city(request.city())
                .state(request.state())
                .country(request.country())
                .postalCode(request.postalCode())
                .latitude(request.latitude())
                .longitude(request.longitude())
                .timezone(request.timezone())
                .workingHours(request.workingHours())
                .status(request.status() == null ? BranchStatus.ACTIVE : request.status())
                .manager(resolveUser(request.managerId()))
                .establishedDate(request.establishedDate())
                .logoUrl(request.logoUrl())
                .remarks(request.remarks())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        LibraryBranch saved = branchRepository.save(branch);
        log.info("Branch Created: code={} name={} actor={}", saved.getBranchCode(), saved.getBranchName(), actor);
        publishAudit("BRANCH_CREATED", saved, null, snapshot(saved), actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedBranchResponse search(String query, BranchType branchType, BranchStatus status, String city, String country,
            UUID managerId, Boolean includeDeleted, Pageable pageable) {
        var page = branchRepository.findAll(LibraryBranchSpecifications.search(query, branchType, status, city, country, managerId,
                includeDeleted), pageable);
        return new PagedBranchResponse(page.getContent().stream().map(mapper::toSummary).toList(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public BranchResponse get(UUID id) {
        return mapper.toResponse(findActive(id));
    }

    @Override
    @Transactional
    public BranchResponse update(UUID id, UpdateBranchRequest request, String actor) {
        LibraryBranch branch = findActive(id);
        validator.validateTimezone(request.timezone());
        LibraryBranch parent = resolveBranch(request.parentBranchId());
        validator.validateParent(branch, parent);
        branch.setBranchName(request.branchName().trim());
        branch.setShortName(request.shortName());
        branch.setBranchType(request.branchType());
        branch.setParentBranch(parent);
        branch.setEmail(request.email());
        branch.setPhone(request.phone());
        branch.setWebsite(request.website());
        branch.setAddressLine1(request.addressLine1());
        branch.setAddressLine2(request.addressLine2());
        branch.setCity(request.city());
        branch.setState(request.state());
        branch.setCountry(request.country());
        branch.setPostalCode(request.postalCode());
        branch.setLatitude(request.latitude());
        branch.setLongitude(request.longitude());
        branch.setTimezone(request.timezone());
        branch.setWorkingHours(request.workingHours());
        branch.setStatus(request.status());
        branch.setManager(resolveUser(request.managerId()));
        branch.setEstablishedDate(request.establishedDate());
        branch.setLogoUrl(request.logoUrl());
        branch.setRemarks(request.remarks());
        branch.setUpdatedBy(actor);
        LibraryBranch saved = branchRepository.save(branch);
        log.info("Branch Updated: code={} actor={}", saved.getBranchCode(), actor);
        if (saved.getManager() != null) {
            log.info("Manager Assigned: branch={} manager={} actor={}", saved.getBranchCode(), saved.getManager().getUsername(), actor);
        }
        publishAudit("BRANCH_UPDATED", saved, null, snapshot(saved), actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        LibraryBranch branch = findActive(id);
        if (bookCopyRepository.countByBranchIdAndDeletedFalse(id) > 0) {
            throw new BranchDeletionException("Cannot delete branch with active inventory");
        }
        branch.setStatus(BranchStatus.INACTIVE);
        branch.setDeleted(true);
        branch.setUpdatedBy(actor);
        branchRepository.save(branch);
        log.info("Branch Deactivated: code={} actor={}", branch.getBranchCode(), actor);
        publishAudit("BRANCH_DEACTIVATED", branch, snapshot(branch), "{\"deleted\":true,\"status\":\"INACTIVE\"}", actor,
                AuditSeverity.HIGH);
    }

    @Override
    @Transactional
    public BranchResponse restore(UUID id, String actor) {
        LibraryBranch branch = branchRepository.findById(id).orElseThrow(() -> new BranchNotFoundException(id));
        branch.setDeleted(false);
        branch.setStatus(BranchStatus.ACTIVE);
        branch.setUpdatedBy(actor);
        log.info("Branch Activated: code={} actor={}", branch.getBranchCode(), actor);
        LibraryBranch saved = branchRepository.save(branch);
        publishAudit("BRANCH_RESTORED", saved, null, snapshot(saved), actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    public List<InventoryTransferResponse> transferInventory(TransferInventoryRequest request, String actor) {
        if (request.sourceBranchId().equals(request.destinationBranchId())) {
            throw new InventoryTransferException("Source and destination branches must be different");
        }
        LibraryBranch source = findActive(request.sourceBranchId());
        LibraryBranch destination = findActive(request.destinationBranchId());
        if (destination.getStatus() != BranchStatus.ACTIVE) {
            throw new InventoryTransferException("Destination branch must be active");
        }
        return request.bookCopyIds().stream()
                .map(bookCopyId -> transferCopy(bookCopyId, source, destination, request.reason(), request.remarks(), actor))
                .map(mapper::toTransferResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<InventoryTransferResponse> transferHistory(org.springframework.data.domain.Pageable pageable) {
        return transferRepository.findAllByOrderByRequestedAtDesc(pageable).stream()
                .map(mapper::toTransferResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public BranchStatisticsResponse statistics() {
        long reservations = reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.PENDING)
                + reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.WAITLISTED)
                + reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.ALLOCATED);
        return new BranchStatisticsResponse(branchRepository.countByDeletedFalse(),
                branchRepository.countByStatusAndDeletedFalse(BranchStatus.ACTIVE),
                branchRepository.countByStatusAndDeletedFalse(BranchStatus.INACTIVE),
                branchRepository.countByStatusAndDeletedFalse(BranchStatus.UNDER_MAINTENANCE),
                branchRepository.booksPerBranch().stream().map(this::metric).toList(),
                branchRepository.membersPerBranch().stream().map(this::metric).toList(),
                List.of(),
                circulationRepository.countByTransactionStatusInAndDeletedFalse(ACTIVE_CIRCULATION),
                reservations,
                BigDecimal.ZERO,
                assetRepository.totalStorageUsed(),
                branchRepository.booksPerBranch().stream().map(this::metric).toList());
    }

    private InventoryTransfer transferCopy(UUID bookCopyId, LibraryBranch source, LibraryBranch destination, String reason, String remarks,
            String actor) {
        BookCopy copy = bookCopyRepository.findById(bookCopyId)
                .filter(bookCopy -> !bookCopy.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found: " + bookCopyId));
        if (copy.getBranch() == null || !source.getId().equals(copy.getBranch().getId())) {
            throw new InventoryTransferException("Book copy does not belong to source branch: " + copy.getInventoryNumber());
        }
        if (copy.getStatus() != InventoryStatus.AVAILABLE) {
            throw new InventoryTransferException("Only available book copies can be transferred: " + copy.getInventoryNumber());
        }
        if (transferRepository.existsByBookCopyIdAndStatusIn(bookCopyId, ACTIVE_TRANSFERS)) {
            throw new InventoryTransferException("Book copy already has an active transfer: " + copy.getInventoryNumber());
        }
        InventoryTransfer transfer = InventoryTransfer.builder()
                .transferNumber(uniqueTransferNumber())
                .bookCopy(copy)
                .sourceBranch(source)
                .destinationBranch(destination)
                .status(InventoryTransferStatus.RECEIVED)
                .reason(reason)
                .remarks(remarks)
                .requestedAt(Instant.now())
                .approvedAt(Instant.now())
                .dispatchedAt(Instant.now())
                .receivedAt(Instant.now())
                .requestedBy(actor)
                .approvedBy(actor)
                .receivedBy(actor)
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        copy.setBranch(destination);
        copy.setUpdatedBy(actor);
        bookCopyRepository.save(copy);
        InventoryTransfer saved = transferRepository.save(transfer);
        log.info("Inventory Transfer Completed: transfer={} copy={} source={} destination={} actor={}", saved.getTransferNumber(),
                copy.getInventoryNumber(), source.getBranchCode(), destination.getBranchCode(), actor);
        publishTransferAudit(saved, actor);
        return saved;
    }

    private LibraryBranch findActive(UUID id) {
        return branchRepository.findById(id).filter(branch -> !branch.isDeleted()).orElseThrow(() -> new BranchNotFoundException(id));
    }

    private LibraryBranch resolveBranch(UUID id) {
        return id == null ? null : findActive(id);
    }

    private AuthUser resolveUser(UUID id) {
        return id == null ? null : authUserRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    private String uniqueTransferNumber() {
        String transferNumber;
        do {
            transferNumber = TransferNumberGenerator.transferNumber();
        } while (transferRepository.existsByTransferNumberIgnoreCase(transferNumber));
        return transferNumber;
    }

    private BranchStatisticsResponse.Metric metric(Object[] row) {
        return new BranchStatisticsResponse.Metric(String.valueOf(row[0]), ((Number) row[1]).longValue());
    }

    private void publishAudit(String action, LibraryBranch branch, String oldValue, String newValue, String actor, AuditSeverity severity) {
        eventPublisher.publishEvent(AuditEvent.builder()
                .eventType(AuditEventType.SYSTEM_EVENT)
                .action(action)
                .moduleName("BRANCH")
                .entityName("LibraryBranch")
                .entityId(branch.getId().toString())
                .oldValue(oldValue)
                .newValue(newValue)
                .performedBy(actor)
                .username(actor)
                .severity(severity)
                .remarks("Branch management operation")
                .build());
    }

    private void publishTransferAudit(InventoryTransfer transfer, String actor) {
        eventPublisher.publishEvent(AuditEvent.builder()
                .eventType(AuditEventType.SYSTEM_EVENT)
                .action("INVENTORY_TRANSFER_COMPLETED")
                .moduleName("BRANCH")
                .entityName("InventoryTransfer")
                .entityId(transfer.getId().toString())
                .newValue("{\"transferNumber\":\"" + transfer.getTransferNumber() + "\",\"copy\":\""
                        + transfer.getBookCopy().getInventoryNumber() + "\",\"source\":\""
                        + transfer.getSourceBranch().getBranchCode() + "\",\"destination\":\""
                        + transfer.getDestinationBranch().getBranchCode() + "\"}")
                .performedBy(actor)
                .username(actor)
                .severity(AuditSeverity.HIGH)
                .remarks("Inventory ownership transferred between branches")
                .build());
    }

    private String snapshot(LibraryBranch branch) {
        return "{\"branchCode\":\"" + branch.getBranchCode() + "\",\"branchName\":\"" + branch.getBranchName()
                + "\",\"type\":\"" + branch.getBranchType() + "\",\"status\":\"" + branch.getStatus() + "\"}";
    }
}
