package com.yashwanth.librarymanagement.modules.reservation.dto.request;

import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationPriority;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateReservationRequest(
        UUID memberId,
        UUID bookId,
        ReservationPriority priority,
        @Size(max = 1500) String remarks) {}
