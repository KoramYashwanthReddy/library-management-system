package com.yashwanth.librarymanagement.modules.circulation.service.impl;

import com.yashwanth.librarymanagement.modules.circulation.dto.request.IssueBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.request.RenewBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.request.ReturnBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationDetailsResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.PagedCirculationResponse;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationTransaction;
import com.yashwanth.librarymanagement.modules.circulation.exception.CirculationTransactionNotFoundException;
import com.yashwanth.librarymanagement.modules.circulation.exception.InvalidReturnOperationException;
import com.yashwanth.librarymanagement.modules.circulation.mapper.CirculationMapper;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.circulation.service.CirculationService;
import com.yashwanth.librarymanagement.modules.circulation.specification.CirculationSpecifications;
import com.yashwanth.librarymanagement.modules.circulation.util.CirculationNumberGenerator;
import com.yashwanth.librarymanagement.modules.circulation.util.FineCalculator;
import com.yashwanth.librarymanagement.modules.circulation.validator.CirculationValidator;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.exception.BookCopyNotFoundException;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.exception.MemberNotFoundException;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CirculationServiceImpl implements CirculationService {
    private static final int DEFAULT_LOAN_DAYS = 14;
    private static final int DEFAULT_RENEW_DAYS = 14;
    private static final int DEFAULT_RENEW_LIMIT = 2;
    private static final Set<CirculationStatus> ACTIVE_STATUSES = Set.of(
            CirculationStatus.ISSUED, CirculationStatus.RENEWED, CirculationStatus.OVERDUE);

    private final CirculationTransactionRepository transactionRepository;
    private final BookCopyRepository bookCopyRepository;
    private final MemberRepository memberRepository;
    private final CirculationMapper mapper;
    private final CirculationValidator validator;

    @Override
    @Transactional
    public CirculationResponse issue(IssueBookRequest request, String actor) {
        BookCopy copy = resolveCopy(request);
        Member member = resolveMember(request.memberId());
        validator.validateIssue(member, copy);
        LocalDate issueDate = request.issueDate() == null ? LocalDate.now() : request.issueDate();
        LocalDate dueDate = request.dueDate() == null ? issueDate.plusDays(DEFAULT_LOAN_DAYS) : request.dueDate();
        if (dueDate.isBefore(issueDate)) {
            throw new InvalidReturnOperationException("Due date cannot be before issue date");
        }
        CirculationTransaction transaction = CirculationTransaction.builder()
                .transactionNumber(nextTransactionNumber())
                .bookCopy(copy)
                .book(copy.getBook())
                .member(member)
                .issuedBy(actor)
                .issueDate(issueDate)
                .dueDate(dueDate)
                .maximumRenewLimit(request.maximumRenewLimit() == null ? DEFAULT_RENEW_LIMIT : request.maximumRenewLimit())
                .transactionStatus(CirculationStatus.ISSUED)
                .issueRemarks(normalize(request.remarks()))
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        copy.setStatus(InventoryStatus.ISSUED);
        copy.setUpdatedBy(actor);
        member.setCurrentBorrowCount(member.getCurrentBorrowCount() + 1);
        member.setUpdatedBy(actor);
        transactionRepository.save(transaction);
        bookCopyRepository.save(copy);
        memberRepository.save(member);
        log.info("Book Issued transaction={} copy={} member={} actor={}", transaction.getTransactionNumber(),
                copy.getId(), member.getId(), actor);
        log.info("Inventory Updated copy={} status={}", copy.getId(), copy.getStatus());
        log.info("Borrow Count Updated member={} count={}", member.getId(), member.getCurrentBorrowCount());
        return mapper.toResponse(transaction);
    }

    @Override
    @Transactional
    public CirculationResponse returnBook(ReturnBookRequest request, String actor) {
        CirculationTransaction transaction = resolveTransaction(request.transactionId(), request.transactionNumber());
        validator.validateReturn(transaction);
        LocalDate returnDate = request.returnDate() == null ? LocalDate.now() : request.returnDate();
        if (returnDate.isBefore(transaction.getIssueDate())) {
            throw new InvalidReturnOperationException("Return date cannot be before issue date");
        }
        BigDecimal overdueFine = FineCalculator.overdueFine(transaction.getDueDate(), returnDate);
        BigDecimal damageCharge = request.damageCharge() == null ? BigDecimal.ZERO : request.damageCharge();
        BigDecimal lostCharge = request.lostBookCharge() == null ? BigDecimal.ZERO : request.lostBookCharge();
        BookCopy copy = transaction.getBookCopy();
        Member member = transaction.getMember();
        transaction.setReturnDate(returnDate);
        transaction.setReturnedTo(actor);
        transaction.setReturnRemarks(normalize(request.remarks()));
        transaction.setFineAmount(overdueFine);
        transaction.setDamageCharge(damageCharge);
        transaction.setLostBookCharge(lostCharge);
        transaction.setTransactionStatus(resolveReturnStatus(request));
        transaction.setUpdatedBy(actor);
        copy.setStatus(resolveInventoryStatus(request));
        copy.setCondition(request.damaged() ? BookCondition.DAMAGED : copy.getCondition());
        copy.setUpdatedBy(actor);
        member.setCurrentBorrowCount(Math.max(0, member.getCurrentBorrowCount() - 1));
        member.setOutstandingFineAmount(member.getOutstandingFineAmount().add(overdueFine).add(damageCharge).add(lostCharge));
        member.setUpdatedBy(actor);
        transactionRepository.save(transaction);
        bookCopyRepository.save(copy);
        memberRepository.save(member);
        log.info("Book Returned transaction={} actor={}", transaction.getTransactionNumber(), actor);
        log.info("Inventory Updated copy={} status={}", copy.getId(), copy.getStatus());
        log.info("Borrow Count Updated member={} count={}", member.getId(), member.getCurrentBorrowCount());
        return mapper.toResponse(transaction);
    }

    @Override
    @Transactional
    public CirculationResponse renew(RenewBookRequest request, String actor) {
        CirculationTransaction transaction = resolveTransaction(request.transactionId(), request.transactionNumber());
        validator.validateRenew(transaction);
        LocalDate newDueDate = request.newDueDate() == null ? transaction.getDueDate().plusDays(DEFAULT_RENEW_DAYS)
                : request.newDueDate();
        if (!newDueDate.isAfter(transaction.getDueDate())) {
            throw new InvalidReturnOperationException("New due date must be after current due date");
        }
        transaction.setDueDate(newDueDate);
        transaction.setRenewCount(transaction.getRenewCount() + 1);
        transaction.setTransactionStatus(CirculationStatus.RENEWED);
        transaction.setIssueRemarks(mergeRemarks(transaction.getIssueRemarks(), request.remarks()));
        transaction.setUpdatedBy(actor);
        transactionRepository.save(transaction);
        log.info("Book Renewed transaction={} renewCount={} actor={}", transaction.getTransactionNumber(),
                transaction.getRenewCount(), actor);
        return mapper.toResponse(transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedCirculationResponse search(String query, UUID memberId, UUID bookId, String barcode, LocalDate issueDate,
            LocalDate returnDate, CirculationStatus status, Boolean overdue, Boolean includeDeleted, Pageable pageable) {
        var page = transactionRepository.findAll(CirculationSpecifications.search(query, memberId, bookId, barcode,
                issueDate, returnDate, status, overdue, includeDeleted), pageable).map(mapper::toResponse);
        return new PagedCirculationResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public CirculationDetailsResponse get(UUID id) {
        return mapper.toDetails(transactionRepository.findById(id).filter(tx -> !tx.isDeleted())
                .orElseThrow(CirculationTransactionNotFoundException::new));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CirculationResponse> getByMember(UUID memberId) {
        return transactionRepository.findByMemberIdAndDeletedFalse(memberId).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CirculationResponse> getByBook(UUID bookId) {
        return transactionRepository.findByBookIdAndDeletedFalse(bookId).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PagedCirculationResponse overdue(Pageable pageable) {
        return search(null, null, null, null, null, null, null, true, false, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public CirculationStatisticsResponse statistics() {
        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);
        return new CirculationStatisticsResponse(transactionRepository.countByIssueDateAndDeletedFalse(today),
                transactionRepository.countByReturnDateAndDeletedFalse(today),
                transactionRepository.countByTransactionStatusInAndDeletedFalse(ACTIVE_STATUSES),
                transactionRepository.countByDueDateBeforeAndTransactionStatusInAndDeletedFalse(today, ACTIVE_STATUSES),
                transactionRepository.countByIssueDateBetweenAndDeletedFalse(monthStart, today),
                transactionRepository.countByReturnDateBetweenAndDeletedFalse(monthStart, today),
                List.of(), List.of());
    }

    private BookCopy resolveCopy(IssueBookRequest request) {
        if (request.bookCopyId() != null) {
            return bookCopyRepository.findById(request.bookCopyId()).filter(copy -> !copy.isDeleted())
                    .orElseThrow(BookCopyNotFoundException::new);
        }
        if (request.barcode() != null && !request.barcode().isBlank()) {
            return bookCopyRepository.findByBarcodeIgnoreCaseAndDeletedFalse(request.barcode())
                    .orElseThrow(BookCopyNotFoundException::new);
        }
        throw new BookCopyNotFoundException();
    }

    private Member resolveMember(UUID memberId) {
        return memberRepository.findById(memberId).filter(member -> !member.isDeleted()).orElseThrow(MemberNotFoundException::new);
    }

    private CirculationTransaction resolveTransaction(UUID id, String transactionNumber) {
        if (id != null) {
            return transactionRepository.findById(id).filter(tx -> !tx.isDeleted())
                    .orElseThrow(CirculationTransactionNotFoundException::new);
        }
        if (transactionNumber != null && !transactionNumber.isBlank()) {
            return transactionRepository.findByTransactionNumberIgnoreCaseAndDeletedFalse(transactionNumber)
                    .orElseThrow(CirculationTransactionNotFoundException::new);
        }
        throw new CirculationTransactionNotFoundException();
    }

    private CirculationStatus resolveReturnStatus(ReturnBookRequest request) {
        if (request.lost()) {
            return CirculationStatus.LOST;
        }
        if (request.damaged()) {
            return CirculationStatus.DAMAGED;
        }
        return CirculationStatus.RETURNED;
    }

    private InventoryStatus resolveInventoryStatus(ReturnBookRequest request) {
        if (request.lost()) {
            return InventoryStatus.LOST;
        }
        if (request.damaged()) {
            return InventoryStatus.DAMAGED;
        }
        return InventoryStatus.AVAILABLE;
    }

    private String nextTransactionNumber() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String number = CirculationNumberGenerator.transactionNumber();
            if (!transactionRepository.existsByTransactionNumberIgnoreCase(number)) {
                return number;
            }
        }
        throw new InvalidReturnOperationException("Unable to generate unique transaction number");
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String mergeRemarks(String existing, String addition) {
        String normalized = normalize(addition);
        if (normalized == null) {
            return existing;
        }
        return existing == null || existing.isBlank() ? normalized : existing + System.lineSeparator() + normalized;
    }
}
