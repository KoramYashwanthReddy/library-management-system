package com.yashwanth.librarymanagement.modules.book.dto.request;

import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.book.entity.BookAvailabilityStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateBookStatusRequest(@NotNull Status status, BookAvailabilityStatus availabilityStatus) {}
