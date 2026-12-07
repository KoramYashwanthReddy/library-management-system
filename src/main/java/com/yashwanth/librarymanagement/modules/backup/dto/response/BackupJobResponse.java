package com.yashwanth.librarymanagement.modules.backup.dto.response;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupStatus;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import com.yashwanth.librarymanagement.modules.backup.entity.TriggerType;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record BackupJobResponse(UUID id, String backupNumber, BackupType backupType, BackupStatus status,
        TriggerType triggerType, Instant startedAt, Instant completedAt, long backupSize, double compressionRatio,
        boolean encrypted, String checksum, String storageLocation, String createdBy, String remarks,
        List<BackupFileResponse> files, List<BackupVerificationResponse> verifications) {
}
