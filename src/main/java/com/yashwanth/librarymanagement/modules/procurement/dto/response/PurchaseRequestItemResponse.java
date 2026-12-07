package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

public record PurchaseRequestItemResponse(UUID id, String bookTitle, String isbn, String author, String publisher,
        Integer quantity, BigDecimal estimatedPrice, String remarks) {}
