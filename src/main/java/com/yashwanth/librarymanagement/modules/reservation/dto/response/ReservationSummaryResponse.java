package com.yashwanth.librarymanagement.modules.reservation.dto.response;

import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import java.time.LocalDate;
import java.util.UUID;

public record ReservationSummaryResponse(
        UUID id,
        String reservationNumber,
        String memberName,
        String bookTitle,
        int queuePosition,
        LocalDate reservationDate,
        ReservationStatus status) {}
