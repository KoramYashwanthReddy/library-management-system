package com.yashwanth.librarymanagement.modules.procurement.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record GoodsReceiptItemRequest(
        @NotNull UUID purchaseOrderItemId,
        @Min(1) Integer receivedQuantity,
        @Min(0) Integer acceptedQuantity,
        @Min(0) Integer rejectedQuantity,
        String remarks) {}
