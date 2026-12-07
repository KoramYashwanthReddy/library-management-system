package com.yashwanth.librarymanagement.modules.iam.dto.request;

import com.yashwanth.librarymanagement.modules.iam.entity.PermissionCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreatePermissionRequest(
        @NotBlank @Size(max = 120) String code,
        @NotBlank @Size(max = 120) String name,
        @Size(max = 500) String description,
        @NotNull PermissionCategory category) {}
