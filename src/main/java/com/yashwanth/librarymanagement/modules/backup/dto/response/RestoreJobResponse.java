package com.yashwanth.librarymanagement.modules.backup.dto.response;

import com.yashwanth.librarymanagement.modules.backup.entity.RestoreStatus;
import java.time.Instant;
import java.util.UUID;

public record RestoreJobResponse(UUID id, String restoreNumber, UUID backupFileId, RestoreStatus status,
        Instant startedAt, Instant completedAt, String restoredBy, String restoreLocation, String remarks) {
}
