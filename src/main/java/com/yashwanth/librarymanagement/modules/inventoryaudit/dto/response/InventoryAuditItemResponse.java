package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.VerificationStatus;
import java.util.UUID;

public record InventoryAuditItemResponse(UUID id, UUID bookCopyId, UUID bookId, String bookTitle, String isbn,
        String accessionNumber, String expectedLocation, String actualLocation, String barcode, String rfidTag,
        BookCondition physicalCondition, VerificationStatus verificationStatus, String remarks) {}
