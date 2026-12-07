package com.yashwanth.librarymanagement.modules.reservation.validator;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import com.yashwanth.librarymanagement.modules.reservation.exception.BookNotReservableException;
import com.yashwanth.librarymanagement.modules.reservation.exception.DuplicateReservationException;
import com.yashwanth.librarymanagement.modules.reservation.exception.QueueOperationException;
import com.yashwanth.librarymanagement.modules.reservation.exception.ReservationLimitExceededException;
import com.yashwanth.librarymanagement.modules.reservation.repository.ReservationRepository;
import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ReservationValidator {
    private static final int MAX_ACTIVE_RESERVATIONS = 5;
    private static final Set<ReservationStatus> ACTIVE_RESERVATIONS = Set.of(
            ReservationStatus.PENDING, ReservationStatus.WAITLISTED, ReservationStatus.ALLOCATED);
    private static final Set<CirculationStatus> ACTIVE_BORROWS = Set.of(
            CirculationStatus.ISSUED, CirculationStatus.RENEWED, CirculationStatus.OVERDUE);

    private final ReservationRepository reservationRepository;
    private final CirculationTransactionRepository circulationRepository;

    public void validateCreate(Member member, UUID bookId) {
        if (member.getStatus() != MembershipStatus.ACTIVE || member.getMembershipExpiryDate().isBefore(LocalDate.now())) {
            throw new BookNotReservableException("Only active members can reserve books");
        }
        if (reservationRepository.existsByMemberIdAndBookIdAndStatusInAndDeletedFalse(member.getId(), bookId, ACTIVE_RESERVATIONS)) {
            throw new DuplicateReservationException();
        }
        if (reservationRepository.countByMemberIdAndStatusInAndDeletedFalse(member.getId(), ACTIVE_RESERVATIONS) >= MAX_ACTIVE_RESERVATIONS) {
            throw new ReservationLimitExceededException();
        }
        if (circulationRepository.existsByMemberIdAndBookIdAndTransactionStatusInAndDeletedFalse(member.getId(), bookId, ACTIVE_BORROWS)) {
            throw new BookNotReservableException("Member has already borrowed this book");
        }
    }

    public void validateCollect(ReservationStatus status) {
        if (status != ReservationStatus.ALLOCATED) {
            throw new QueueOperationException("Only allocated reservations can be collected");
        }
    }

    public void validateCancel(ReservationStatus status) {
        if (status == ReservationStatus.COLLECTED || status == ReservationStatus.EXPIRED || status == ReservationStatus.CANCELLED) {
            throw new QueueOperationException("Reservation cannot be cancelled in its current status");
        }
    }
}
