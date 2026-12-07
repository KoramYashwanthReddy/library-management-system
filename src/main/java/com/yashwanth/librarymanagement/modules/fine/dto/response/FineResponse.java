package com.yashwanth.librarymanagement.modules.fine.dto.response;

import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentStatus;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberSummaryResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record FineResponse(
        UUID id,
        String fineNumber,
        MemberSummaryResponse member,
        UUID circulationTransactionId,
        UUID bookCopyId,
        FineType fineType,
        String reason,
        BigDecimal amount,
        BigDecimal discountAmount,
        BigDecimal waiverAmount,
        BigDecimal paidAmount,
        BigDecimal outstandingAmount,
        PaymentStatus paymentStatus,
        FineStatus fineStatus,
        LocalDate dueDate,
        LocalDate paidDate,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt) {}
