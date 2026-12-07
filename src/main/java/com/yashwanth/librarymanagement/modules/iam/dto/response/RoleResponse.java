package com.yashwanth.librarymanagement.modules.iam.dto.response;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record RoleResponse(
        UUID id,
        String code,
        String name,
        String description,
        boolean systemRole,
        boolean enabled,
        int hierarchyLevel,
        Set<PermissionResponse> permissions,
        Instant createdAt,
        Instant updatedAt) {}
