package com.yashwanth.librarymanagement.modules.circulation.validator;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationTransaction;
import com.yashwanth.librarymanagement.modules.circulation.exception.BookAlreadyIssuedException;
import com.yashwanth.librarymanagement.modules.circulation.exception.BookNotAvailableException;
import com.yashwanth.librarymanagement.modules.circulation.exception.BorrowLimitExceededException;
import com.yashwanth.librarymanagement.modules.circulation.exception.InvalidReturnOperationException;
import com.yashwanth.librarymanagement.modules.circulation.exception.MembershipExpiredException;
import com.yashwanth.librarymanagement.modules.circulation.exception.OutstandingFineException;
import com.yashwanth.librarymanagement.modules.circulation.exception.RenewLimitExceededException;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CirculationValidator {
    private static final Set<CirculationStatus> ACTIVE_STATUSES = Set.of(
            CirculationStatus.ISSUED, CirculationStatus.RENEWED, CirculationStatus.OVERDUE);
    private final CirculationTransactionRepository transactionRepository;

    public void validateIssue(Member member, BookCopy copy) {
        if (member.isDeleted() || member.getStatus() == MembershipStatus.EXPIRED
                || member.getMembershipExpiryDate().isBefore(LocalDate.now())) {
            throw new MembershipExpiredException();
        }
        if (member.getStatus() == MembershipStatus.BLOCKED || member.getStatus() == MembershipStatus.SUSPENDED) {
            throw new com.yashwanth.librarymanagement.modules.member.exception.MembershipBlockedException();
        }
        if (member.getOutstandingFineAmount() != null
                && member.getOutstandingFineAmount().compareTo(BigDecimal.ZERO) > 0) {
            throw new OutstandingFineException();
        }
        if (member.getCurrentBorrowCount() >= member.getMaximumBorrowLimit()) {
            throw new BorrowLimitExceededException();
        }
        if (copy.isDeleted() || copy.getStatus() != InventoryStatus.AVAILABLE || !copy.isAvailable()) {
            throw new BookNotAvailableException();
        }
        if (transactionRepository.existsByBookCopyIdAndTransactionStatusInAndDeletedFalse(copy.getId(), ACTIVE_STATUSES)) {
            throw new BookAlreadyIssuedException();
        }
    }

    public void validateReturn(CirculationTransaction transaction) {
        if (!ACTIVE_STATUSES.contains(transaction.getTransactionStatus())) {
            throw new InvalidReturnOperationException("Only active circulation transactions can be returned");
        }
    }

    public void validateRenew(CirculationTransaction transaction) {
        if (!ACTIVE_STATUSES.contains(transaction.getTransactionStatus())) {
            throw new InvalidReturnOperationException("Only active circulation transactions can be renewed");
        }
        if (transaction.getRenewCount() >= transaction.getMaximumRenewLimit()) {
            throw new RenewLimitExceededException();
        }
    }
}
