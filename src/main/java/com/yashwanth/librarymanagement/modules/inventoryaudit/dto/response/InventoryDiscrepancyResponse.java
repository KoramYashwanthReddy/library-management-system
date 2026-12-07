package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.DiscrepancySeverity;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.DiscrepancyType;
import java.util.UUID;

public record InventoryDiscrepancyResponse(UUID id, UUID bookCopyId, String accessionNumber,
        DiscrepancyType discrepancyType, String expectedValue, String actualValue, DiscrepancySeverity severity,
        boolean resolved, String resolutionRemarks) {}
