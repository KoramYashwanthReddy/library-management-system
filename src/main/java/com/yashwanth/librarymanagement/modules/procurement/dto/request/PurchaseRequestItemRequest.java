package com.yashwanth.librarymanagement.modules.procurement.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;

public record PurchaseRequestItemRequest(
        @NotBlank String bookTitle,
        @Pattern(regexp = "^(|[0-9Xx-]{10,17})$", message = "ISBN must be valid ISBN-10 or ISBN-13 format") String isbn,
        String author,
        String publisher,
        @Min(1) Integer quantity,
        @DecimalMin(value = "0.01") BigDecimal estimatedPrice,
        String remarks) {}
