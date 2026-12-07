package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response;

import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AdjustmentReason;
import java.time.Instant;
import java.util.UUID;

public record StockAdjustmentResponse(UUID id, UUID auditId, UUID bookCopyId, AdjustmentReason adjustmentReason,
        InventoryStatus oldStatus, InventoryStatus newStatus, String adjustedBy, Instant adjustedDate, String remarks) {}
