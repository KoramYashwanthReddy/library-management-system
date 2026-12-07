package com.yashwanth.librarymanagement.modules.branch.dto.response;

import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchType;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record BranchResponse(
        UUID id,
        String branchCode,
        String branchName,
        String shortName,
        BranchType branchType,
        UUID parentBranchId,
        String parentBranchName,
        String email,
        String phone,
        String website,
        String addressLine1,
        String addressLine2,
        String city,
        String state,
        String country,
        String postalCode,
        BigDecimal latitude,
        BigDecimal longitude,
        String timezone,
        String workingHours,
        BranchStatus status,
        UUID managerId,
        String managerName,
        LocalDate establishedDate,
        String logoUrl,
        String remarks,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy,
        boolean deleted) {}
