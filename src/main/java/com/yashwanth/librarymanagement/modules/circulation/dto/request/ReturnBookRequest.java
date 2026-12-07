package com.yashwanth.librarymanagement.modules.circulation.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record ReturnBookRequest(
        UUID transactionId,
        String transactionNumber,
        LocalDate returnDate,
        boolean lost,
        boolean damaged,
        @DecimalMin("0.00") BigDecimal damageCharge,
        @DecimalMin("0.00") BigDecimal lostBookCharge,
        @Size(max = 1500) String remarks) {}
