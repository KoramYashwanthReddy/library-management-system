package com.yashwanth.librarymanagement.modules.fine.dto.response;

import com.yashwanth.librarymanagement.modules.fine.entity.PaymentMethod;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberSummaryResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record PaymentResponse(
        UUID id,
        String paymentNumber,
        String fineNumber,
        MemberSummaryResponse member,
        BigDecimal amount,
        PaymentMethod paymentMethod,
        String transactionReference,
        LocalDate paymentDate,
        String collectedBy,
        String receiptNumber,
        String remarks,
        Instant createdAt,
        Instant updatedAt) {}
