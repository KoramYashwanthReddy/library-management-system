package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import com.yashwanth.librarymanagement.modules.procurement.entity.GoodsReceiptStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record GoodsReceiptResponse(UUID id, String receiptNumber, UUID purchaseOrderId, String orderNumber,
        LocalDate receivedDate, GoodsReceiptStatus status, String receivedBy, String verifiedBy, Instant verifiedAt,
        String remarks, List<GoodsReceiptItemResponse> items) {}
