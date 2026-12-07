package com.yashwanth.librarymanagement.modules.fine.service.impl;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationTransaction;
import com.yashwanth.librarymanagement.modules.circulation.exception.CirculationTransactionNotFoundException;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.fine.dto.request.CreateFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.request.PaymentRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.request.UpdateFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.request.WaiveFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineDetailsResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineStatisticsResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PagedFineResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PagedPaymentResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PaymentResponse;
import com.yashwanth.librarymanagement.modules.fine.entity.Fine;
import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import com.yashwanth.librarymanagement.modules.fine.entity.Payment;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentMethod;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentStatus;
import com.yashwanth.librarymanagement.modules.fine.exception.FineNotFoundException;
import com.yashwanth.librarymanagement.modules.fine.exception.InvalidFineOperationException;
import com.yashwanth.librarymanagement.modules.fine.exception.PaymentNotFoundException;
import com.yashwanth.librarymanagement.modules.fine.mapper.FineMapper;
import com.yashwanth.librarymanagement.modules.fine.repository.FineRepository;
import com.yashwanth.librarymanagement.modules.fine.repository.PaymentRepository;
import com.yashwanth.librarymanagement.modules.fine.service.FineService;
import com.yashwanth.librarymanagement.modules.fine.specification.FineSpecifications;
import com.yashwanth.librarymanagement.modules.fine.specification.PaymentSpecifications;
import com.yashwanth.librarymanagement.modules.fine.util.FinancialNumberGenerator;
import com.yashwanth.librarymanagement.modules.fine.validator.FineValidator;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.exception.BookCopyNotFoundException;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.exception.MemberNotFoundException;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class FineServiceImpl implements FineService {
    private final FineRepository fineRepository;
    private final PaymentRepository paymentRepository;
    private final MemberRepository memberRepository;
    private final CirculationTransactionRepository circulationRepository;
    private final BookCopyRepository bookCopyRepository;
    private final FineMapper mapper;

    @Override
    @Transactional
    public FineResponse create(CreateFineRequest request, String actor) {
        Member member = resolveMember(request.memberId());
        Fine fine = Fine.builder()
                .fineNumber(nextFineNumber())
                .member(member)
                .circulationTransaction(resolveTransaction(request.circulationTransactionId()))
                .bookCopy(resolveCopy(request.bookCopyId()))
                .fineType(request.fineType())
                .reason(request.reason().trim())
                .amount(request.amount())
                .discountAmount(zero(request.discountAmount()))
                .waiverAmount(BigDecimal.ZERO)
                .paidAmount(BigDecimal.ZERO)
                .dueDate(request.dueDate() == null ? LocalDate.now().plusDays(7) : request.dueDate())
                .remarks(normalize(request.remarks()))
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        recalculate(fine);
        fineRepository.save(fine);
        syncMemberOutstanding(member);
        log.info("Fine Generated fineNumber={} member={} amount={} actor={}", fine.getFineNumber(), member.getId(),
                fine.getAmount(), actor);
        return mapper.toResponse(fine);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedFineResponse searchFines(String query, UUID memberId, UUID bookId, FineStatus fineStatus,
            FineType fineType, PaymentStatus paymentStatus, LocalDate fromDate, LocalDate toDate, Boolean includeDeleted,
            Pageable pageable) {
        var page = fineRepository.findAll(FineSpecifications.search(query, memberId, bookId, fineStatus, fineType,
                paymentStatus, fromDate, toDate, includeDeleted), pageable).map(mapper::toResponse);
        return new PagedFineResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public FineDetailsResponse getFine(UUID id) {
        return mapper.toDetails(findActiveFine(id));
    }

    @Override
    @Transactional
    public FineResponse update(UUID id, UpdateFineRequest request, String actor) {
        Fine fine = findActiveFine(id);
        FineValidator.validateOpen(fine);
        fine.setFineType(request.fineType());
        fine.setReason(request.reason().trim());
        fine.setAmount(request.amount());
        fine.setDiscountAmount(zero(request.discountAmount()));
        fine.setDueDate(request.dueDate());
        fine.setFineStatus(request.fineStatus());
        fine.setRemarks(normalize(request.remarks()));
        fine.setUpdatedBy(actor);
        recalculate(fine);
        fineRepository.save(fine);
        syncMemberOutstanding(fine.getMember());
        log.info("Fine Updated id={} actor={}", id, actor);
        return mapper.toResponse(fine);
    }

    @Override
    @Transactional
    public FineResponse waive(UUID id, WaiveFineRequest request, String actor) {
        Fine fine = findActiveFine(id);
        FineValidator.validateWaiver(fine, request.amount());
        fine.setWaiverAmount(fine.getWaiverAmount().add(request.amount()));
        fine.setRemarks(mergeRemarks(fine.getRemarks(), request.remarks()));
        fine.setUpdatedBy(actor);
        recalculate(fine);
        fineRepository.save(fine);
        syncMemberOutstanding(fine.getMember());
        log.info("Fine Waived id={} amount={} actor={}", id, request.amount(), actor);
        return mapper.toResponse(fine);
    }

    @Override
    @Transactional
    public FineResponse cancel(UUID id, String actor) {
        Fine fine = findActiveFine(id);
        if (fine.getPaidAmount().compareTo(BigDecimal.ZERO) > 0) {
            throw new InvalidFineOperationException("Paid fine cannot be cancelled; process refund workflow instead");
        }
        fine.setFineStatus(FineStatus.CANCELLED);
        fine.setPaymentStatus(PaymentStatus.WAIVED);
        fine.setOutstandingAmount(BigDecimal.ZERO);
        fine.setUpdatedBy(actor);
        fineRepository.save(fine);
        syncMemberOutstanding(fine.getMember());
        log.info("Fine Cancelled id={} actor={}", id, actor);
        return mapper.toResponse(fine);
    }

    @Override
    @Transactional
    public PaymentResponse collectPayment(PaymentRequest request, String actor) {
        Fine fine = findActiveFine(request.fineId());
        FineValidator.validatePayment(fine, request.amount());
        Payment payment = Payment.builder()
                .paymentNumber(nextPaymentNumber())
                .fine(fine)
                .member(fine.getMember())
                .amount(request.amount())
                .paymentMethod(request.paymentMethod())
                .transactionReference(normalize(request.transactionReference()))
                .paymentDate(request.paymentDate() == null ? LocalDate.now() : request.paymentDate())
                .collectedBy(actor)
                .receiptNumber(nextReceiptNumber())
                .remarks(normalize(request.remarks()))
                .build();
        fine.setPaidAmount(fine.getPaidAmount().add(request.amount()));
        fine.setPaidDate(payment.getPaymentDate());
        fine.setUpdatedBy(actor);
        recalculate(fine);
        paymentRepository.save(payment);
        fineRepository.save(fine);
        syncMemberOutstanding(fine.getMember());
        log.info("Payment Collected paymentNumber={} fine={} amount={} actor={}", payment.getPaymentNumber(),
                fine.getFineNumber(), payment.getAmount(), actor);
        return mapper.toPaymentResponse(payment);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedPaymentResponse searchPayments(String query, UUID memberId, UUID fineId, PaymentMethod method,
            LocalDate fromDate, LocalDate toDate, Pageable pageable) {
        var page = paymentRepository.findAll(PaymentSpecifications.search(query, memberId, fineId, method, fromDate,
                toDate), pageable).map(mapper::toPaymentResponse);
        return new PagedPaymentResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPayment(UUID id) {
        return mapper.toPaymentResponse(paymentRepository.findById(id).orElseThrow(PaymentNotFoundException::new));
    }

    @Override
    @Transactional(readOnly = true)
    public List<FineResponse> getByMember(UUID memberId) {
        return fineRepository.findByMemberIdAndDeletedFalse(memberId).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public FineStatisticsResponse statistics() {
        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);
        return new FineStatisticsResponse(fineRepository.countByDeletedFalse(), fineRepository.sumPaidAmount(),
                fineRepository.sumOutstandingAmount(), fineRepository.sumPaidAmountByPaidDate(today),
                fineRepository.sumPaidAmountByPaidDateBetween(monthStart, today), fineRepository.sumWaiverAmount(),
                fineRepository.sumAmountByFineType(FineType.LOST_BOOK_FINE),
                fineRepository.sumAmountByFineType(FineType.DAMAGED_BOOK_FINE));
    }

    private Fine findActiveFine(UUID id) {
        return fineRepository.findById(id).filter(fine -> !fine.isDeleted()).orElseThrow(FineNotFoundException::new);
    }

    private Member resolveMember(UUID id) {
        return memberRepository.findById(id).filter(member -> !member.isDeleted()).orElseThrow(MemberNotFoundException::new);
    }

    private CirculationTransaction resolveTransaction(UUID id) {
        if (id == null) {
            return null;
        }
        return circulationRepository.findById(id).filter(tx -> !tx.isDeleted())
                .orElseThrow(CirculationTransactionNotFoundException::new);
    }

    private BookCopy resolveCopy(UUID id) {
        if (id == null) {
            return null;
        }
        return bookCopyRepository.findById(id).filter(copy -> !copy.isDeleted()).orElseThrow(BookCopyNotFoundException::new);
    }

    private void recalculate(Fine fine) {
        BigDecimal payable = fine.getAmount().subtract(fine.getDiscountAmount()).subtract(fine.getWaiverAmount());
        if (payable.compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidFineOperationException("Discount and waiver cannot exceed fine amount");
        }
        BigDecimal outstanding = payable.subtract(fine.getPaidAmount());
        if (outstanding.compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidFineOperationException("Paid amount cannot exceed payable fine amount");
        }
        fine.setOutstandingAmount(outstanding);
        if (fine.getFineStatus() == FineStatus.CANCELLED) {
            fine.setPaymentStatus(PaymentStatus.WAIVED);
        } else if (outstanding.compareTo(BigDecimal.ZERO) == 0 && fine.getWaiverAmount().compareTo(BigDecimal.ZERO) > 0
                && fine.getPaidAmount().compareTo(BigDecimal.ZERO) == 0) {
            fine.setPaymentStatus(PaymentStatus.WAIVED);
            fine.setFineStatus(FineStatus.CLOSED);
        } else if (outstanding.compareTo(BigDecimal.ZERO) == 0) {
            fine.setPaymentStatus(PaymentStatus.PAID);
            fine.setFineStatus(FineStatus.CLOSED);
        } else if (fine.getPaidAmount().compareTo(BigDecimal.ZERO) > 0) {
            fine.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        } else {
            fine.setPaymentStatus(PaymentStatus.UNPAID);
            fine.setFineStatus(FineStatus.ACTIVE);
        }
    }

    private void syncMemberOutstanding(Member member) {
        BigDecimal outstanding = fineRepository.findByMemberIdAndDeletedFalse(member.getId()).stream()
                .filter(fine -> fine.getFineStatus() == FineStatus.ACTIVE)
                .map(Fine::getOutstandingAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        member.setOutstandingFineAmount(outstanding);
        memberRepository.save(member);
    }

    private String nextFineNumber() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String number = FinancialNumberGenerator.fineNumber();
            if (!fineRepository.existsByFineNumberIgnoreCase(number)) {
                return number;
            }
        }
        throw new InvalidFineOperationException("Unable to generate unique fine number");
    }

    private String nextPaymentNumber() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String number = FinancialNumberGenerator.paymentNumber();
            if (!paymentRepository.existsByPaymentNumberIgnoreCase(number)) {
                return number;
            }
        }
        throw new InvalidFineOperationException("Unable to generate unique payment number");
    }

    private String nextReceiptNumber() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String number = FinancialNumberGenerator.receiptNumber();
            if (!paymentRepository.existsByReceiptNumberIgnoreCase(number)) {
                return number;
            }
        }
        throw new InvalidFineOperationException("Unable to generate unique receipt number");
    }

    private BigDecimal zero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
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
