package com.yashwanth.librarymanagement.modules.reservation.dto.response;

public record ReservationStatisticsResponse(
        long activeReservations,
        long pendingReservations,
        long expiredReservations,
        long cancelledReservations,
        long allocatedReservations,
        long currentWaitlistSize) {}
