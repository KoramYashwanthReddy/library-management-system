package com.yashwanth.librarymanagement.modules.branch.dto.request;

import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record CreateBranchRequest(
        @NotBlank @Size(max = 80) String branchCode,
        @NotBlank @Size(max = 180) String branchName,
        @Size(max = 80) String shortName,
        @NotNull BranchType branchType,
        UUID parentBranchId,
        @Email @Size(max = 254) String email,
        @Size(max = 30) String phone,
        @Size(max = 500) String website,
        @NotBlank @Size(max = 255) String addressLine1,
        @Size(max = 255) String addressLine2,
        @NotBlank @Size(max = 120) String city,
        @NotBlank @Size(max = 120) String state,
        @NotBlank @Size(max = 120) String country,
        @NotBlank @Size(max = 30) String postalCode,
        @DecimalMin("-90.0") @DecimalMax("90.0") BigDecimal latitude,
        @DecimalMin("-180.0") @DecimalMax("180.0") BigDecimal longitude,
        @NotBlank @Size(max = 80) String timezone,
        @Size(max = 1500) String workingHours,
        BranchStatus status,
        UUID managerId,
        LocalDate establishedDate,
        @Size(max = 500) String logoUrl,
        @Size(max = 1500) String remarks) {}
