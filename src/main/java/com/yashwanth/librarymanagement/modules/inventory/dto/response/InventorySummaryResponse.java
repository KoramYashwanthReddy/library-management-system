package com.yashwanth.librarymanagement.modules.inventory.dto.response;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import java.util.UUID;

public record InventorySummaryResponse(
        UUID id,
        String inventoryNumber,
        String barcode,
        String bookCode,
        String bookTitle,
        String shelf,
        String rack,
        BookCondition condition,
        InventoryStatus status,
        boolean available) {}
