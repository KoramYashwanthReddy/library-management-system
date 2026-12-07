package com.yashwanth.librarymanagement.modules.fine.dto.response;

import java.math.BigDecimal;

public record FineStatisticsResponse(
        long totalFines,
        BigDecimal collectedAmount,
        BigDecimal outstandingAmount,
        BigDecimal todaysCollection,
        BigDecimal monthlyCollection,
        BigDecimal waivedAmount,
        BigDecimal lostBookCharges,
        BigDecimal damagedBookCharges) {}
