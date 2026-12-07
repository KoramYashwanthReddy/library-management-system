package com.yashwanth.librarymanagement.modules.disposal.dto.response;

import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record DisposalResponse(UUID id, String requestNumber, UUID branchId, String branchName, UUID requestedById,
        String requestedBy, LocalDate requestDate, DisposalStatus status, String remarks, Instant approvalDate,
        String approvedBy, Instant completedDate, String completedBy, Instant createdAt, Instant updatedAt,
        List<DisposalItemResponse> items, List<DisposalApprovalResponse> approvals, List<DisposalRecordResponse> records) {}
