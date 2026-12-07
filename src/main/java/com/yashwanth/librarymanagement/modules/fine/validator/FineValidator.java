package com.yashwanth.librarymanagement.modules.fine.validator;

import com.yashwanth.librarymanagement.modules.fine.entity.Fine;
import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.exception.InvalidFineOperationException;
import com.yashwanth.librarymanagement.modules.fine.exception.InvalidPaymentException;
import java.math.BigDecimal;
import lombok.experimental.UtilityClass;

@UtilityClass
public class FineValidator {
    public static void validateOpen(Fine fine) {
        if (fine.isDeleted() || fine.getFineStatus() != FineStatus.ACTIVE) {
            throw new InvalidFineOperationException("Fine is not active");
        }
    }

    public static void validatePayment(Fine fine, BigDecimal amount) {
        validateOpen(fine);
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidPaymentException("Payment amount must be positive");
        }
        if (amount.compareTo(fine.getOutstandingAmount()) > 0) {
            throw new InvalidPaymentException("Payment amount exceeds outstanding fine");
        }
    }

    public static void validateWaiver(Fine fine, BigDecimal amount) {
        validateOpen(fine);
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidFineOperationException("Waiver amount must be positive");
        }
        if (amount.compareTo(fine.getOutstandingAmount()) > 0) {
            throw new InvalidFineOperationException("Waiver amount exceeds outstanding fine");
        }
    }
}
