package com.yashwanth.librarymanagement.modules.category.dto.request;

import com.yashwanth.librarymanagement.common.enums.Status;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateCategoryRequest(
        @NotBlank @Size(max = 80) String code,
        @NotBlank @Size(max = 160) String name,
        @Size(max = 1_000) String description,
        UUID parentId,
        @Min(0) int displayOrder,
        Status status) {}
