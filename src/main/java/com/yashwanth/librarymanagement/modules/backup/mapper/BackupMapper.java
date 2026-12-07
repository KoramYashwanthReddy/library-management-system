package com.yashwanth.librarymanagement.modules.backup.mapper;

import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupFileResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupHistoryResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupJobResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupScheduleResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupVerificationResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.RestoreJobResponse;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupFile;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupHistory;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupJob;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupSchedule;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupVerification;
import com.yashwanth.librarymanagement.modules.backup.entity.RestoreJob;
import org.springframework.stereotype.Component;

@Component
public class BackupMapper {
    public BackupJobResponse toResponse(BackupJob job) {
        return new BackupJobResponse(job.getId(), job.getBackupNumber(), job.getBackupType(), job.getStatus(),
                job.getTriggerType(), job.getStartedAt(), job.getCompletedAt(), job.getBackupSize(),
                job.getCompressionRatio(), job.isEncrypted(), job.getChecksum(), job.getStorageLocation(),
                job.getCreatedBy(), job.getRemarks(), job.getFiles().stream().map(this::toResponse).toList(),
                job.getVerifications().stream().map(this::toResponse).toList());
    }

    public BackupFileResponse toResponse(BackupFile file) {
        return new BackupFileResponse(file.getId(), file.getFileName(), file.getFilePath(), file.getFileSize(),
                file.getChecksum(), file.isEncrypted(), file.isCompressed(), file.getStorageProvider(),
                file.getRetentionUntil(), file.isDeleted());
    }

    public BackupVerificationResponse toResponse(BackupVerification verification) {
        return new BackupVerificationResponse(verification.getId(), verification.isVerified(),
                verification.getVerificationTime(), verification.isChecksumMatched(), verification.isIntegrityPassed(),
                verification.getVerifiedBy());
    }

    public RestoreJobResponse toResponse(RestoreJob restore) {
        return new RestoreJobResponse(restore.getId(), restore.getRestoreNumber(), restore.getBackupFile().getId(),
                restore.getStatus(), restore.getStartedAt(), restore.getCompletedAt(), restore.getRestoredBy(),
                restore.getRestoreLocation(), restore.getRemarks());
    }

    public BackupHistoryResponse toResponse(BackupHistory history) {
        return new BackupHistoryResponse(history.getId(), history.getBackupJob().getBackupNumber(), history.getEvent(),
                history.getEventTime(), history.getPerformedBy(), history.getRemarks());
    }

    public BackupScheduleResponse toResponse(BackupSchedule schedule) {
        return new BackupScheduleResponse(schedule.getId(), schedule.getScheduleName(), schedule.getBackupType(),
                schedule.getCronExpression(), schedule.isEnabled(), schedule.getLastExecution(), schedule.getNextExecution());
    }
}
