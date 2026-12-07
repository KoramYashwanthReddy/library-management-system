package com.yashwanth.librarymanagement.modules.branch.dto.response;

import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchType;
import java.util.UUID;

public record BranchSummaryResponse(
        UUID id,
        String branchCode,
        String branchName,
        String shortName,
        BranchType branchType,
        BranchStatus status,
        String city,
        String country,
        String managerName,
        boolean deleted) {}
