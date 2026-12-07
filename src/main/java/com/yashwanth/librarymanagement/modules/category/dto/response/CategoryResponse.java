package com.yashwanth.librarymanagement.modules.category.dto.response;

import com.yashwanth.librarymanagement.common.enums.Status;
import java.time.Instant;
import java.util.UUID;

public record CategoryResponse(
        UUID id,
        String code,
        String name,
        String description,
        CategorySummaryResponse parent,
        int level,
        int displayOrder,
        Status status,
        boolean active,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
