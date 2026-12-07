package com.yashwanth.librarymanagement.modules.fine.dto.response;

import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentStatus;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.InventorySummaryResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberSummaryResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record FineDetailsResponse(
        UUID id,
        String fineNumber,
        MemberSummaryResponse member,
        UUID circulationTransactionId,
        InventorySummaryResponse bookCopy,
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
        String remarks,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
