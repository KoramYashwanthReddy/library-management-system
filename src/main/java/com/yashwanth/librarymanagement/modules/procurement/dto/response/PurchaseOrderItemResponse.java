package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

public record PurchaseOrderItemResponse(UUID id, String bookTitle, String isbn, Integer quantity, BigDecimal unitPrice,
        BigDecimal lineTotal, Integer receivedQuantity, Integer invoicedQuantity) {}
