package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditType;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record InventoryAuditResponse(UUID id, String auditNumber, UUID branchId, String branchName, String auditName,
        AuditType auditType, AuditStatus auditStatus, LocalDate scheduledDate, Instant startedDate,
        Instant completedDate, String remarks, String createdBy, String approvedBy, Instant createdAt, Instant updatedAt,
        List<InventoryAuditItemResponse> items, List<InventoryDiscrepancyResponse> discrepancies) {}
