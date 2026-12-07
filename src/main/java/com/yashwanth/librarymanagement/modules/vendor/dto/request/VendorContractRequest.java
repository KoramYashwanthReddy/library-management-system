package com.yashwanth.librarymanagement.modules.vendor.dto.request;

import com.yashwanth.librarymanagement.modules.vendor.entity.ContractStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record VendorContractRequest(@NotBlank String contractNumber, @NotNull LocalDate startDate,
        @NotNull LocalDate endDate, LocalDate renewalDate, @DecimalMin("0.01") BigDecimal contractValue,
        @NotBlank String currency, ContractStatus status, String remarks) {}
