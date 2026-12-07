package com.yashwanth.librarymanagement.modules.disposal.validator;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalStatus;
import com.yashwanth.librarymanagement.modules.disposal.exception.InvalidDisposalException;
import com.yashwanth.librarymanagement.modules.disposal.repository.BookDisposalRecordRepository;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import com.yashwanth.librarymanagement.modules.reservation.repository.ReservationRepository;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DisposalValidator {
    private static final Set<CirculationStatus> ACTIVE_CIRCULATION = Set.of(CirculationStatus.ISSUED, CirculationStatus.OVERDUE, CirculationStatus.RENEWED);
    private static final Set<ReservationStatus> ACTIVE_RESERVATIONS = Set.of(ReservationStatus.PENDING, ReservationStatus.WAITLISTED, ReservationStatus.ALLOCATED);

    private final CirculationTransactionRepository circulationRepository;
    private final ReservationRepository reservationRepository;
    private final BookDisposalRecordRepository recordRepository;

    public void validateEditable(BookDisposalRequest request) {
        if (request.getStatus() != DisposalStatus.DRAFT) {
            throw new InvalidDisposalException("Only draft disposal requests can be updated");
        }
    }

    public void validateSubmittable(BookDisposalRequest request) {
        validateEditable(request);
        if (request.getItems().isEmpty()) {
            throw new InvalidDisposalException("Disposal request must contain at least one book copy");
        }
    }

    public void validateApproval(BookDisposalRequest request) {
        if (request.getStatus() != DisposalStatus.SUBMITTED && request.getStatus() != DisposalStatus.UNDER_REVIEW) {
            throw new InvalidDisposalException("Only submitted disposal requests can be approved or rejected");
        }
    }

    public void validateCompletion(BookDisposalRequest request) {
        if (request.getStatus() != DisposalStatus.APPROVED) {
            throw new InvalidDisposalException("Only approved disposal requests can be completed");
        }
    }

    public void validateBookCopyEligible(BookCopy copy) {
        if (copy.isDeleted() || copy.getStatus() == InventoryStatus.DISCARDED) {
            throw new InvalidDisposalException("Book copy is already deleted or discarded");
        }
        if (recordRepository.existsByBookCopyId(copy.getId())) {
            throw new InvalidDisposalException("Book copy already has a disposal record");
        }
        if (circulationRepository.existsByBookCopyIdAndTransactionStatusInAndDeletedFalse(copy.getId(), ACTIVE_CIRCULATION)) {
            throw new InvalidDisposalException("Currently issued book copies cannot be disposed");
        }
        if (reservationRepository.countByBookIdAndStatusInAndDeletedFalse(copy.getBook().getId(), ACTIVE_RESERVATIONS) > 0) {
            throw new InvalidDisposalException("Reserved books cannot be disposed");
        }
    }
}
