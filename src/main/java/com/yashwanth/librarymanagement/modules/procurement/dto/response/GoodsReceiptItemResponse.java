package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import java.util.UUID;

public record GoodsReceiptItemResponse(UUID id, UUID purchaseOrderItemId, String bookTitle, Integer receivedQuantity,
        Integer acceptedQuantity, Integer rejectedQuantity, String remarks) {}
