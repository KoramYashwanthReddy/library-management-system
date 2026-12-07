package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import jakarta.validation.constraints.NotBlank;

public record ScanInventoryItemRequest(@NotBlank String barcode, String rfidTag, String actualLocation,
        BookCondition physicalCondition, String remarks) {}
