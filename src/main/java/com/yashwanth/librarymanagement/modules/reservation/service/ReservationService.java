package com.yashwanth.librarymanagement.modules.reservation.service;

import com.yashwanth.librarymanagement.modules.reservation.dto.request.CreateReservationRequest;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.PagedReservationResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationDetailsResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface ReservationService {
    ReservationResponse create(CreateReservationRequest request, String actor);
    PagedReservationResponse search(String query, UUID memberId, UUID bookId, ReservationStatus status,
            Integer queuePosition, LocalDate reservationDate, Boolean includeDeleted, Pageable pageable);
    ReservationDetailsResponse get(UUID id);
    ReservationResponse cancel(UUID id, String actor);
    ReservationResponse collect(UUID id, String actor);
    List<ReservationResponse> getByMember(UUID memberId);
    List<ReservationResponse> getByBook(UUID bookId);
    ReservationStatisticsResponse statistics();
    int expireReservations(String actor);
    int promoteQueues(String actor);
}
