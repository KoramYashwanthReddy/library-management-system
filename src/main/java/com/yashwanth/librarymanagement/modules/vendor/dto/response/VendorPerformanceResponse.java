package com.yashwanth.librarymanagement.modules.vendor.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record VendorPerformanceResponse(UUID id, BigDecimal qualityRating, BigDecimal deliveryRating,
        BigDecimal pricingRating, BigDecimal supportRating, BigDecimal overallRating, LocalDate lastEvaluationDate,
        String remarks) {}
