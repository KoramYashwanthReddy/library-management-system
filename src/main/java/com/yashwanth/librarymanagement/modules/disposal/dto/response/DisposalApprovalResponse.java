package com.yashwanth.librarymanagement.modules.disposal.dto.response;

import com.yashwanth.librarymanagement.modules.disposal.entity.ApprovalStatus;
import java.time.Instant;
import java.util.UUID;

public record DisposalApprovalResponse(UUID id, UUID approverId, String approver, ApprovalStatus approvalStatus,
        Instant approvalDate, String comments) {}
