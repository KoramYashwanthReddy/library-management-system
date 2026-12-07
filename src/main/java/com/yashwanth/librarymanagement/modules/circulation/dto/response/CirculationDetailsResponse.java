package com.yashwanth.librarymanagement.modules.circulation.dto.response;

import com.yashwanth.librarymanagement.modules.book.dto.response.BookSummaryResponse;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.InventorySummaryResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberSummaryResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record CirculationDetailsResponse(
        UUID id,
        String transactionNumber,
        InventorySummaryResponse bookCopy,
        BookSummaryResponse book,
        MemberSummaryResponse member,
        String issuedBy,
        String returnedTo,
        LocalDate issueDate,
        LocalDate dueDate,
        LocalDate returnDate,
        int renewCount,
        int maximumRenewLimit,
        CirculationStatus transactionStatus,
        String issueRemarks,
        String returnRemarks,
        BigDecimal fineAmount,
        BigDecimal lostBookCharge,
        BigDecimal damageCharge,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
