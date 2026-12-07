package com.yashwanth.librarymanagement.modules.branch.dto.response;

import com.yashwanth.librarymanagement.modules.branch.entity.InventoryTransferStatus;
import java.time.Instant;
import java.util.UUID;

public record InventoryTransferResponse(
        UUID id,
        String transferNumber,
        UUID bookCopyId,
        String inventoryNumber,
        UUID sourceBranchId,
        String sourceBranchName,
        UUID destinationBranchId,
        String destinationBranchName,
        InventoryTransferStatus status,
        String reason,
        String remarks,
        Instant requestedAt,
        Instant approvedAt,
        Instant dispatchedAt,
        Instant receivedAt,
        String requestedBy,
        String approvedBy,
        String receivedBy) {}
