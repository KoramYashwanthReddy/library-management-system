package com.yashwanth.librarymanagement.modules.fine.dto.request;

import com.yashwanth.librarymanagement.modules.fine.entity.PaymentMethod;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record PaymentRequest(
        @NotNull UUID fineId,
        @NotNull @DecimalMin("0.01") BigDecimal amount,
        @NotNull PaymentMethod paymentMethod,
        @Size(max = 180) String transactionReference,
        LocalDate paymentDate,
        @Size(max = 1500) String remarks) {}
