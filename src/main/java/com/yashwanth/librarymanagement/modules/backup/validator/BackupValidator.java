package com.yashwanth.librarymanagement.modules.backup.validator;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupFile;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupJob;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupStatus;
import com.yashwanth.librarymanagement.modules.backup.exception.BackupException;
import java.time.LocalDate;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
public class BackupValidator {
    public void ensureNoRunningBackup(boolean runningExists) {
        if (runningExists) {
            throw new BackupException("Only one backup job may run at a time");
        }
    }

    public void ensureCompleted(BackupJob job) {
        if (job.getStatus() != BackupStatus.COMPLETED) {
            throw new BackupException("Only completed backups can be verified, restored, or downloaded");
        }
    }

    public void ensureRetentionValid(int retentionDays) {
        if (retentionDays < 1 || retentionDays > 3650) {
            throw new BackupException("Retention must be between 1 and 3650 days");
        }
    }

    public void ensureRestorable(BackupFile file) {
        if (file.isDeleted() || file.getRetentionUntil().isBefore(LocalDate.now())) {
            throw new BackupException("Backup file is expired or deleted");
        }
        if (!file.isEncrypted() || !file.isCompressed()) {
            throw new BackupException("Backup file must be encrypted and compressed before restore");
        }
    }

    public Set<BackupStatus> runningStatuses() {
        return Set.of(BackupStatus.PENDING, BackupStatus.RUNNING, BackupStatus.VERIFYING);
    }
}
