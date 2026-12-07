package com.yashwanth.librarymanagement.modules.inventory.dto.response;

import com.yashwanth.librarymanagement.modules.book.dto.response.BookSummaryResponse;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record BookCopyResponse(
        UUID id,
        String inventoryNumber,
        String barcode,
        String qrCode,
        String rfidTag,
        BookSummaryResponse book,
        LocalDate acquisitionDate,
        BigDecimal purchasePrice,
        String vendor,
        UUID branchId,
        String branchName,
        String shelf,
        String rack,
        BookCondition condition,
        InventoryStatus status,
        boolean available,
        LocalDate lastInventoryAudit,
        String remarks,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
