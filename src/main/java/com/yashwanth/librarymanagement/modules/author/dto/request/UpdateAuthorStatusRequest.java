package com.yashwanth.librarymanagement.modules.author.dto.request;

import com.yashwanth.librarymanagement.common.enums.Status;
import jakarta.validation.constraints.NotNull;

public record UpdateAuthorStatusRequest(@NotNull Status status) {}
