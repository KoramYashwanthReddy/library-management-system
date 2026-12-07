package com.yashwanth.librarymanagement.modules.publisher.dto.request;

import com.yashwanth.librarymanagement.common.enums.Status;
import jakarta.validation.constraints.NotNull;

public record UpdatePublisherStatusRequest(@NotNull Status status) {}
