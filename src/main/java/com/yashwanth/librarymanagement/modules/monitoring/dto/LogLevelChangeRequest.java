package com.yashwanth.librarymanagement.modules.monitoring.dto;

import jakarta.validation.constraints.NotBlank;

public record LogLevelChangeRequest(@NotBlank String loggerName, @NotBlank String level) {
}
