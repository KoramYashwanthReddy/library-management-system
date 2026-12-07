package com.yashwanth.librarymanagement.modules.inventoryaudit.validator;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAudit;
import com.yashwanth.librarymanagement.modules.inventoryaudit.exception.InvalidInventoryAuditException;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class InventoryAuditValidatorTests {
    private final InventoryAuditValidator validator = new InventoryAuditValidator();

    @Test
    void plannedAuditCannotStartBeforeScheduledDate() {
        InventoryAudit audit = InventoryAudit.builder()
                .auditStatus(AuditStatus.PLANNED)
                .scheduledDate(LocalDate.now().plusDays(1))
                .build();

        assertThrows(InvalidInventoryAuditException.class, () -> validator.validateStartDate(audit));
    }

    @Test
    void reservedBookCannotBeAdjustedAutomatically() {
        assertThrows(InvalidInventoryAuditException.class,
                () -> validator.validateAdjustmentStatus(InventoryStatus.RESERVED, InventoryStatus.MISSING));
    }

    @Test
    void changedAvailableStatusAdjustmentIsAccepted() {
        assertDoesNotThrow(() -> validator.validateAdjustmentStatus(InventoryStatus.AVAILABLE, InventoryStatus.MISSING));
    }
}
