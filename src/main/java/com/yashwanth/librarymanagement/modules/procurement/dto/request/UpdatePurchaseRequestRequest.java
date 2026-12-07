package com.yashwanth.librarymanagement.modules.procurement.dto.request;

import com.yashwanth.librarymanagement.modules.procurement.entity.Priority;
import jakarta.validation.Valid;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record UpdatePurchaseRequestRequest(
        @NotNull UUID branchId,
        @NotBlank String justification,
        @NotNull Priority priority,
        @FutureOrPresent LocalDate expectedDeliveryDate,
        String remarks,
        @NotEmpty List<@Valid PurchaseRequestItemRequest> items) {}
