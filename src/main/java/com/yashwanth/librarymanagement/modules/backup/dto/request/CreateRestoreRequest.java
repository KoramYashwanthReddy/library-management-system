package com.yashwanth.librarymanagement.modules.backup.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateRestoreRequest(@NotBlank String approvalCode, String restoreLocation, String remarks) {
}
