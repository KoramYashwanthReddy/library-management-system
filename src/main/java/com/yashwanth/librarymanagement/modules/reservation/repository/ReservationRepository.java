package com.yashwanth.librarymanagement.modules.reservation.repository;

import com.yashwanth.librarymanagement.modules.reservation.entity.Reservation;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ReservationRepository extends JpaRepository<Reservation, UUID>, JpaSpecificationExecutor<Reservation> {
    boolean existsByReservationNumberIgnoreCase(String reservationNumber);

    boolean existsByMemberIdAndBookIdAndStatusInAndDeletedFalse(UUID memberId, UUID bookId, Collection<ReservationStatus> statuses);

    long countByMemberIdAndStatusInAndDeletedFalse(UUID memberId, Collection<ReservationStatus> statuses);

    long countByBookIdAndStatusInAndDeletedFalse(UUID bookId, Collection<ReservationStatus> statuses);

    long countByDeletedFalse();

    long countByStatusAndDeletedFalse(ReservationStatus status);

    List<Reservation> findByMemberIdAndDeletedFalse(UUID memberId);

    List<Reservation> findByBookIdAndDeletedFalse(UUID bookId);

    List<Reservation> findByStatusAndReservationExpiryDateBeforeAndDeletedFalse(ReservationStatus status, LocalDate date);

    List<Reservation> findByStatusInAndReservationExpiryDateBeforeAndDeletedFalse(Collection<ReservationStatus> statuses, LocalDate date);

    List<Reservation> findByBookIdAndStatusInAndDeletedFalseOrderByPriorityDescQueuePositionAscCreatedAtAsc(
            UUID bookId, Collection<ReservationStatus> statuses);
}
