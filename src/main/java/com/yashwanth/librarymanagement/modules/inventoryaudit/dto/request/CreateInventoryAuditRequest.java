package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditType;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record CreateInventoryAuditRequest(@NotNull UUID branchId, @NotBlank String auditName,
        @NotNull AuditType auditType, @NotNull @FutureOrPresent LocalDate scheduledDate, String remarks,
        List<UUID> assignedUserIds) {}
