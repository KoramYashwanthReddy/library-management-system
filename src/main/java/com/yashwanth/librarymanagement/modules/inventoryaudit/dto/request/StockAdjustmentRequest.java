package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request;

import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AdjustmentReason;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record StockAdjustmentRequest(@NotNull UUID bookCopyId, @NotNull AdjustmentReason adjustmentReason,
        @NotNull InventoryStatus newStatus, String remarks) {}
