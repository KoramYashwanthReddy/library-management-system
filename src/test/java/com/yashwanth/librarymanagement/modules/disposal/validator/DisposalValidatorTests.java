package com.yashwanth.librarymanagement.modules.disposal.validator;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalStatus;
import com.yashwanth.librarymanagement.modules.disposal.exception.InvalidDisposalException;
import com.yashwanth.librarymanagement.modules.disposal.repository.BookDisposalRecordRepository;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.reservation.repository.ReservationRepository;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class DisposalValidatorTests {
    private final CirculationTransactionRepository circulationRepository = mock(CirculationTransactionRepository.class);
    private final ReservationRepository reservationRepository = mock(ReservationRepository.class);
    private final BookDisposalRecordRepository recordRepository = mock(BookDisposalRecordRepository.class);
    private final DisposalValidator validator = new DisposalValidator(circulationRepository, reservationRepository, recordRepository);

    @Test
    void nonDraftRequestCannotBeUpdated() {
        BookDisposalRequest request = BookDisposalRequest.builder().status(DisposalStatus.SUBMITTED).build();

        assertThrows(InvalidDisposalException.class, () -> validator.validateEditable(request));
    }

    @Test
    void alreadyDisposedCopyIsRejected() {
        UUID copyId = UUID.randomUUID();
        BookCopy copy = BookCopy.builder().id(copyId).book(Book.builder().id(UUID.randomUUID()).build())
                .status(InventoryStatus.AVAILABLE).deleted(false).build();
        when(recordRepository.existsByBookCopyId(copyId)).thenReturn(true);

        assertThrows(InvalidDisposalException.class, () -> validator.validateBookCopyEligible(copy));
    }

    @Test
    void eligibleAvailableCopyIsAccepted() {
        BookCopy copy = BookCopy.builder().id(UUID.randomUUID()).book(Book.builder().id(UUID.randomUUID()).build())
                .status(InventoryStatus.AVAILABLE).deleted(false).build();
        when(recordRepository.existsByBookCopyId(any())).thenReturn(false);
        when(circulationRepository.existsByBookCopyIdAndTransactionStatusInAndDeletedFalse(any(), any())).thenReturn(false);
        when(reservationRepository.countByBookIdAndStatusInAndDeletedFalse(any(), any())).thenReturn(0L);

        assertDoesNotThrow(() -> validator.validateBookCopyEligible(copy));
    }
}
