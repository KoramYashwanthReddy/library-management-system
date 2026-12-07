package com.yashwanth.librarymanagement.modules.reservation.dto.response;

import com.yashwanth.librarymanagement.modules.book.dto.response.BookSummaryResponse;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.InventorySummaryResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberSummaryResponse;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationPriority;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ReservationDetailsResponse(
        UUID id,
        String reservationNumber,
        MemberSummaryResponse member,
        BookSummaryResponse book,
        InventorySummaryResponse allocatedBookCopy,
        int queuePosition,
        LocalDate reservationDate,
        LocalDate reservationExpiryDate,
        LocalDate allocationDate,
        LocalDate collectedDate,
        LocalDate cancellationDate,
        ReservationStatus status,
        ReservationPriority priority,
        String remarks,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
