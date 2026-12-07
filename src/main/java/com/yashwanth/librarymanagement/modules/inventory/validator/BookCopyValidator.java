package com.yashwanth.librarymanagement.modules.inventory.validator;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.exception.DuplicateBarcodeException;
import com.yashwanth.librarymanagement.modules.inventory.exception.DuplicateInventoryNumberException;
import com.yashwanth.librarymanagement.modules.inventory.exception.InvalidInventoryStatusException;
import com.yashwanth.librarymanagement.modules.inventory.exception.InventoryOperationException;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BookCopyValidator {
    private final BookCopyRepository repository;

    public void ensureUniqueGeneratedCodes(String inventoryNumber, String barcode) {
        if (repository.existsByInventoryNumberIgnoreCase(inventoryNumber)) {
            throw new DuplicateInventoryNumberException();
        }
        if (repository.existsByBarcodeIgnoreCase(barcode)) {
            throw new DuplicateBarcodeException();
        }
    }

    public void validateRfidTag(String rfidTag) {
        if (rfidTag != null && repository.existsByRfidTagIgnoreCaseAndRfidTagIsNotNull(rfidTag)) {
            throw new InventoryOperationException("RFID tag already exists");
        }
    }

    public void validateAuditDates(LocalDate acquisitionDate, LocalDate lastInventoryAudit) {
        if (acquisitionDate != null && acquisitionDate.isAfter(LocalDate.now().plusDays(1))) {
            throw new InventoryOperationException("Acquisition date cannot be in the future");
        }
        if (lastInventoryAudit != null && lastInventoryAudit.isAfter(LocalDate.now().plusDays(1))) {
            throw new InventoryOperationException("Last inventory audit date cannot be in the future");
        }
    }

    public void validateDeleteAllowed(BookCopy copy) {
        if (copy.getStatus() == InventoryStatus.ISSUED) {
            throw new InventoryOperationException("Issued book copy cannot be deleted");
        }
    }

    public void validateStatusChange(InventoryStatus status) {
        if (status == null) {
            throw new InvalidInventoryStatusException("Inventory status is required");
        }
    }
}
