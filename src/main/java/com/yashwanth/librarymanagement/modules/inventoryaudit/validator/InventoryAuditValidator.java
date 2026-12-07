package com.yashwanth.librarymanagement.modules.inventoryaudit.validator;

import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAudit;
import com.yashwanth.librarymanagement.modules.inventoryaudit.exception.InvalidInventoryAuditException;
import java.time.LocalDate;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
public class InventoryAuditValidator {
    public void requirePlanned(InventoryAudit audit) {
        if (audit.getAuditStatus() != AuditStatus.PLANNED) {
            throw new InvalidInventoryAuditException("Only planned audits can be updated or started");
        }
    }

    public void requireInProgress(InventoryAudit audit) {
        if (audit.getAuditStatus() != AuditStatus.IN_PROGRESS) {
            throw new InvalidInventoryAuditException("Audit must be in progress");
        }
    }

    public void requireCompleted(InventoryAudit audit) {
        if (audit.getAuditStatus() != AuditStatus.COMPLETED) {
            throw new InvalidInventoryAuditException("Only completed audits can be approved");
        }
    }

    public void validateStartDate(InventoryAudit audit) {
        if (audit.getScheduledDate().isAfter(LocalDate.now())) {
            throw new InvalidInventoryAuditException("Audit cannot start before scheduled date");
        }
    }

    public void validateAdjustmentStatus(InventoryStatus currentStatus, InventoryStatus newStatus) {
        if (currentStatus == InventoryStatus.RESERVED) {
            throw new InvalidInventoryAuditException("Reserved books cannot be adjusted automatically");
        }
        if (currentStatus == newStatus) {
            throw new InvalidInventoryAuditException("Adjustment must change stock status");
        }
    }

    public boolean isActive(AuditStatus status) {
        return Set.of(AuditStatus.PLANNED, AuditStatus.IN_PROGRESS, AuditStatus.PAUSED).contains(status);
    }
}
