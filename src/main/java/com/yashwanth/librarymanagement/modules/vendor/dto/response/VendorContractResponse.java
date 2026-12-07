package com.yashwanth.librarymanagement.modules.vendor.dto.response;

import com.yashwanth.librarymanagement.modules.vendor.entity.ContractStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record VendorContractResponse(UUID id, String contractNumber, LocalDate startDate, LocalDate endDate,
        LocalDate renewalDate, BigDecimal contractValue, String currency, ContractStatus status, String remarks) {}
