package com.yashwanth.librarymanagement.modules.procurement.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record CreatePurchaseOrderRequest(
        @NotNull UUID purchaseRequestId,
        @NotNull UUID vendorId,
        @FutureOrPresent LocalDate expectedDeliveryDate,
        @DecimalMin("0.00") BigDecimal tax,
        @DecimalMin("0.00") BigDecimal discount,
        @NotEmpty List<@Valid PurchaseOrderItemRequest> items) {}
