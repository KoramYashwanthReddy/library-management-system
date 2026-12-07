package com.yashwanth.librarymanagement.modules.iam.dto.response;

import com.yashwanth.librarymanagement.modules.iam.entity.PermissionCategory;
import java.time.Instant;
import java.util.UUID;

public record PermissionResponse(
        UUID id,
        String code,
        String name,
        String description,
        PermissionCategory category,
        Instant createdAt,
        Instant updatedAt) {}
