package com.yashwanth.librarymanagement.modules.backup.dto.request;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CreateBackupRequest(@NotNull BackupType backupType, StorageProvider storageProvider,
        @Min(1) Integer retentionDays, String remarks) {
}
