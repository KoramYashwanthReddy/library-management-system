package com.yashwanth.librarymanagement.modules.reservation.dto.response;

import java.util.List;

public record PagedReservationResponse(
        List<ReservationResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
