package com.yashwanth.librarymanagement.modules.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MemberRejectionRequest(@NotBlank @Size(max = 500) String reason) {}
