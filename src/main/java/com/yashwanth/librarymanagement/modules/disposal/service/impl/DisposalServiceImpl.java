package com.yashwanth.librarymanagement.modules.disposal.service.impl;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.repository.LibraryBranchRepository;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.ApprovalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.CompleteDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.CreateDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.DisposalItemRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.UpdateDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalCertificateResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalReportResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.PagedDisposalResponse;
import com.yashwanth.librarymanagement.modules.disposal.entity.ApprovalStatus;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalApproval;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalItem;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRecord;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalMethod;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalMethodType;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalReason;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalStatus;
import com.yashwanth.librarymanagement.modules.disposal.exception.DisposalNotFoundException;
import com.yashwanth.librarymanagement.modules.disposal.exception.InvalidDisposalException;
import com.yashwanth.librarymanagement.modules.disposal.mapper.DisposalMapper;
import com.yashwanth.librarymanagement.modules.disposal.repository.BookDisposalRecordRepository;
import com.yashwanth.librarymanagement.modules.disposal.repository.BookDisposalRequestRepository;
import com.yashwanth.librarymanagement.modules.disposal.repository.DisposalMethodRepository;
import com.yashwanth.librarymanagement.modules.disposal.repository.DisposalReasonRepository;
import com.yashwanth.librarymanagement.modules.disposal.service.DisposalService;
import com.yashwanth.librarymanagement.modules.disposal.specification.DisposalSpecifications;
import com.yashwanth.librarymanagement.modules.disposal.util.DisposalNumberGenerator;
import com.yashwanth.librarymanagement.modules.disposal.validator.DisposalValidator;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class DisposalServiceImpl implements DisposalService {
    private final BookDisposalRequestRepository requestRepository;
    private final BookDisposalRecordRepository recordRepository;
    private final DisposalReasonRepository reasonRepository;
    private final DisposalMethodRepository methodRepository;
    private final BookCopyRepository bookCopyRepository;
    private final AuthUserRepository userRepository;
    private final LibraryBranchRepository branchRepository;
    private final DisposalMapper mapper;
    private final DisposalValidator validator;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    public DisposalResponse create(CreateDisposalRequest request, String actor) {
        AuthUser user = user(actor);
        LibraryBranch branch = branch(request.branchId());
        BookDisposalRequest disposal = BookDisposalRequest.builder()
                .requestNumber(uniqueRequestNumber()).branch(branch).requestedBy(user)
                .remarks(request.remarks()).status(DisposalStatus.DRAFT).build();
        request.items().stream().map(this::item).forEach(disposal::addItem);
        BookDisposalRequest saved = requestRepository.save(disposal);
        audit("DISPOSAL_REQUEST_CREATED", saved.getId(), actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedDisposalResponse search(String query, DisposalStatus status, UUID branchId, String requestedBy,
            String approvedBy, LocalDate from, LocalDate to, Pageable pageable) {
        var page = requestRepository.findAll(DisposalSpecifications.search(query, status, branchId, requestedBy, approvedBy, from, to), pageable);
        return new PagedDisposalResponse(page.getContent().stream().map(mapper::toResponse).toList(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isLast());
    }

    @Override @Transactional(readOnly = true)
    public DisposalResponse get(UUID id) { return mapper.toResponse(find(id)); }

    @Override
    public DisposalResponse update(UUID id, UpdateDisposalRequest request, String actor) {
        BookDisposalRequest disposal = find(id);
        validator.validateEditable(disposal);
        disposal.setBranch(branch(request.branchId()));
        disposal.setRemarks(request.remarks());
        disposal.replaceItems(request.items().stream().map(this::item).toList());
        audit("DISPOSAL_REQUEST_UPDATED", id, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(disposal);
    }

    @Override
    public void delete(UUID id, String actor) {
        BookDisposalRequest disposal = find(id);
        validator.validateEditable(disposal);
        disposal.setStatus(DisposalStatus.CANCELLED);
        audit("DISPOSAL_REQUEST_DELETED", id, actor, AuditSeverity.HIGH);
    }

    @Override
    public DisposalResponse submit(UUID id, String actor) {
        BookDisposalRequest disposal = find(id);
        validator.validateSubmittable(disposal);
        disposal.getItems().forEach(item -> validator.validateBookCopyEligible(item.getBookCopy()));
        disposal.setStatus(DisposalStatus.SUBMITTED);
        audit("DISPOSAL_REQUEST_SUBMITTED", id, actor, AuditSeverity.MEDIUM);
        return mapper.toResponse(disposal);
    }

    @Override
    public DisposalResponse approve(UUID id, ApprovalRequest request, String actor) {
        BookDisposalRequest disposal = find(id);
        validator.validateApproval(disposal);
        AuthUser approver = user(actor);
        disposal.setStatus(DisposalStatus.APPROVED);
        disposal.setApprovedBy(actor);
        disposal.setApprovalDate(Instant.now());
        disposal.getApprovals().add(BookDisposalApproval.builder().request(disposal).approver(approver)
                .approvalStatus(ApprovalStatus.APPROVED).comments(request.comments()).build());
        audit("DISPOSAL_REQUEST_APPROVED", id, actor, AuditSeverity.HIGH);
        return mapper.toResponse(disposal);
    }

    @Override
    public DisposalResponse reject(UUID id, ApprovalRequest request, String actor) {
        BookDisposalRequest disposal = find(id);
        validator.validateApproval(disposal);
        disposal.setStatus(DisposalStatus.REJECTED);
        disposal.getApprovals().add(BookDisposalApproval.builder().request(disposal).approver(user(actor))
                .approvalStatus(ApprovalStatus.REJECTED).comments(request.comments()).build());
        audit("DISPOSAL_REQUEST_REJECTED", id, actor, AuditSeverity.HIGH);
        return mapper.toResponse(disposal);
    }

    @Override
    public DisposalResponse complete(UUID id, CompleteDisposalRequest request, String actor) {
        BookDisposalRequest disposal = find(id);
        validator.validateCompletion(disposal);
        DisposalMethod method = methodRepository.findById(request.disposalMethodId())
                .orElseThrow(() -> new DisposalNotFoundException("Disposal method not found"));
        for (BookDisposalItem item : disposal.getItems()) {
            BookCopy copy = item.getBookCopy();
            validator.validateBookCopyEligible(copy);
            BigDecimal finalValue = request.finalValues() == null ? null : request.finalValues().get(item.getId());
            String certificate = uniqueCertificateNumber();
            copy.setStatus(statusFor(item.getReason().getReasonType()));
            copy.setAvailable(false);
            copy.setUpdatedBy(actor);
            disposal.getRecords().add(BookDisposalRecord.builder().bookCopy(copy).request(disposal)
                    .disposalMethod(method).disposedBy(actor).finalValue(finalValue)
                    .certificateNumber(certificate).remarks(request.remarks()).build());
        }
        disposal.setStatus(DisposalStatus.COMPLETED);
        disposal.setCompletedBy(actor);
        disposal.setCompletedDate(Instant.now());
        audit("DISPOSAL_REQUEST_COMPLETED", id, actor, AuditSeverity.HIGH);
        return mapper.toResponse(disposal);
    }

    @Override
    public DisposalResponse cancel(UUID id, String actor) {
        BookDisposalRequest disposal = find(id);
        if (disposal.getStatus() == DisposalStatus.COMPLETED) {
            throw new InvalidDisposalException("Completed disposal requests cannot be cancelled");
        }
        disposal.setStatus(DisposalStatus.CANCELLED);
        audit("DISPOSAL_REQUEST_CANCELLED", id, actor, AuditSeverity.HIGH);
        return mapper.toResponse(disposal);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DisposalCertificateResponse> certificates(UUID requestId) {
        BookDisposalRequest request = find(requestId);
        return request.getRecords().stream().map(record -> new DisposalCertificateResponse(record.getCertificateNumber(),
                request.getRequestNumber(), record.getBookCopy().getBook().getTitle(), record.getBookCopy().getBook().getIsbn13(),
                record.getBookCopy().getInventoryNumber(), request.getBranch().getBranchName(),
                request.getItems().stream().filter(i -> i.getBookCopy().getId().equals(record.getBookCopy().getId())).findFirst()
                        .map(i -> i.getReason().getName()).orElse("Disposal"),
                record.getDisposalMethod().getName(), request.getApprovedBy(), record.getDisposedBy(), record.getDisposedDate(),
                record.getFinalValue(), "DIGITAL_SIGNATURE_PENDING", "DISPOSAL:" + record.getCertificateNumber())).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DisposalReportResponse report() {
        return new DisposalReportResponse(recordRepository.totalDisposed(), 0, 0,
                recordRepository.countByDisposalMethodMethodType(DisposalMethodType.DONATE),
                recordRepository.countByDisposalMethodMethodType(DisposalMethodType.RECYCLE),
                recordRepository.countByDisposalMethodMethodType(DisposalMethodType.AUCTION));
    }

    private BookDisposalRequest find(UUID id) {
        return requestRepository.findById(id).orElseThrow(() -> new DisposalNotFoundException("Disposal request not found"));
    }

    private AuthUser user(String username) {
        return userRepository.findByUsernameIgnoreCase(username).orElseThrow(() -> new DisposalNotFoundException("User not found"));
    }

    private LibraryBranch branch(UUID id) {
        return branchRepository.findById(id).orElseThrow(() -> new DisposalNotFoundException("Branch not found"));
    }

    private BookDisposalItem item(DisposalItemRequest request) {
        BookCopy copy = bookCopyRepository.findById(request.bookCopyId()).orElseThrow(() -> new DisposalNotFoundException("Book copy not found"));
        validator.validateBookCopyEligible(copy);
        DisposalReason reason = reasonRepository.findById(request.reasonId()).orElseThrow(() -> new DisposalNotFoundException("Disposal reason not found"));
        return BookDisposalItem.builder().bookCopy(copy).book(copy.getBook()).isbn(copy.getBook().getIsbn13())
                .accessionNumber(copy.getInventoryNumber()).condition(copy.getCondition()).reason(reason)
                .estimatedValue(request.estimatedValue()).remarks(request.remarks()).build();
    }

    private InventoryStatus statusFor(com.yashwanth.librarymanagement.modules.disposal.entity.DisposalReasonType reasonType) {
        return switch (reasonType) {
            case LOST -> InventoryStatus.LOST;
            case MISSING -> InventoryStatus.MISSING;
            case DAMAGED, IRREPARABLE -> InventoryStatus.DAMAGED;
            default -> InventoryStatus.DISCARDED;
        };
    }

    private String uniqueRequestNumber() {
        String number;
        do { number = DisposalNumberGenerator.requestNumber(); } while (requestRepository.existsByRequestNumberIgnoreCase(number));
        return number;
    }

    private String uniqueCertificateNumber() {
        String number;
        do { number = DisposalNumberGenerator.certificateNumber(); } while (recordRepository.existsByCertificateNumberIgnoreCase(number));
        return number;
    }

    private void audit(String action, UUID id, String actor, AuditSeverity severity) {
        eventPublisher.publishEvent(AuditEvent.builder().eventType(AuditEventType.SYSTEM_EVENT).action(action)
                .moduleName("DISPOSAL").entityName("BookDisposalRequest").entityId(id == null ? null : id.toString())
                .username(actor).severity(severity).remarks("Book disposal workflow event").build());
    }
}
