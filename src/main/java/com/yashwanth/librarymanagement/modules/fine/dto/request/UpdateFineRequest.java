package com.yashwanth.librarymanagement.modules.fine.dto.request;

import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record UpdateFineRequest(
        @NotNull FineType fineType,
        @NotBlank @Size(max = 500) String reason,
        @NotNull @DecimalMin("0.01") BigDecimal amount,
        @DecimalMin("0.00") BigDecimal discountAmount,
        LocalDate dueDate,
        @NotNull FineStatus fineStatus,
        @Size(max = 1500) String remarks) {}
