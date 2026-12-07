package com.yashwanth.librarymanagement.modules.backup.dto.request;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateBackupScheduleRequest(@NotBlank String scheduleName, @NotNull BackupType backupType,
        @NotBlank String cronExpression, boolean enabled) {
}
