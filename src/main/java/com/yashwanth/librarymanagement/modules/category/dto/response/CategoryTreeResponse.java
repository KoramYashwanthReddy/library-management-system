package com.yashwanth.librarymanagement.modules.category.dto.response;

import com.yashwanth.librarymanagement.common.enums.Status;
import java.util.List;
import java.util.UUID;

public record CategoryTreeResponse(
        UUID id,
        String code,
        String name,
        String description,
        int level,
        int displayOrder,
        Status status,
        List<CategoryTreeResponse> children) {}
