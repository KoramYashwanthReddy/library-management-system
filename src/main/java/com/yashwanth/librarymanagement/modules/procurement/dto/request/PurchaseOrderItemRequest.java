package com.yashwanth.librarymanagement.modules.procurement.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.UUID;

public record PurchaseOrderItemRequest(
        @NotNull UUID purchaseRequestItemId,
        @Min(1) Integer quantity,
        @DecimalMin("0.01") BigDecimal unitPrice) {}
