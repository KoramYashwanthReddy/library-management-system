package com.yashwanth.librarymanagement.modules.category.dto.request;

import com.yashwanth.librarymanagement.common.enums.Status;
import jakarta.validation.constraints.NotNull;

public record UpdateCategoryStatusRequest(@NotNull Status status) {}
