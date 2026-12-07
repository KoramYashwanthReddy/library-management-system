package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

public record InvoiceItemResponse(UUID id, UUID purchaseOrderItemId, String bookTitle, Integer quantity,
        BigDecimal unitPrice, BigDecimal lineTotal) {}
