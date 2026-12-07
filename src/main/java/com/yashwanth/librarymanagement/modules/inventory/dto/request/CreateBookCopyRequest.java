package com.yashwanth.librarymanagement.modules.inventory.dto.request;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record CreateBookCopyRequest(
        @NotNull UUID bookId,
        @Size(max = 120) String rfidTag,
        LocalDate acquisitionDate,
        @DecimalMin("0.00") BigDecimal purchasePrice,
        @Size(max = 180) String vendor,
        @Size(max = 80) String shelf,
        @Size(max = 80) String rack,
        BookCondition condition,
        InventoryStatus status,
        LocalDate lastInventoryAudit,
        @Size(max = 1500) String remarks) {}
