package com.yashwanth.librarymanagement.modules.backup.dto.response;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import java.time.Instant;
import java.util.UUID;

public record BackupScheduleResponse(UUID id, String scheduleName, BackupType backupType, String cronExpression,
        boolean enabled, Instant lastExecution, Instant nextExecution) {
}
