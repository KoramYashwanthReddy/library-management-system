package com.yashwanth.librarymanagement.modules.circulation.util;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import lombok.experimental.UtilityClass;

@UtilityClass
public class FineCalculator {
    private static final BigDecimal DAILY_OVERDUE_FINE = new BigDecimal("5.00");

    public static BigDecimal overdueFine(LocalDate dueDate, LocalDate returnDate) {
        if (returnDate == null || dueDate == null || !returnDate.isAfter(dueDate)) {
            return BigDecimal.ZERO;
        }
        return DAILY_OVERDUE_FINE.multiply(BigDecimal.valueOf(ChronoUnit.DAYS.between(dueDate, returnDate)));
    }
}
