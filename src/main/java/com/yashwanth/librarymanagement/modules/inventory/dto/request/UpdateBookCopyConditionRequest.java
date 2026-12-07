package com.yashwanth.librarymanagement.modules.inventory.dto.request;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateBookCopyConditionRequest(
        @NotNull BookCondition condition,
        @Size(max = 1500) String remarks) {}
