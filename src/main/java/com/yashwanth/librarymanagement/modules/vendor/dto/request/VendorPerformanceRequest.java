package com.yashwanth.librarymanagement.modules.vendor.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record VendorPerformanceRequest(
        @NotNull @DecimalMin("0.00") @DecimalMax("5.00") BigDecimal qualityRating,
        @NotNull @DecimalMin("0.00") @DecimalMax("5.00") BigDecimal deliveryRating,
        @NotNull @DecimalMin("0.00") @DecimalMax("5.00") BigDecimal pricingRating,
        @NotNull @DecimalMin("0.00") @DecimalMax("5.00") BigDecimal supportRating,
        String remarks) {}
