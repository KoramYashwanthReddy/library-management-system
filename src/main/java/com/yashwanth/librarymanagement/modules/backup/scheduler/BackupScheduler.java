package com.yashwanth.librarymanagement.modules.backup.scheduler;

import com.yashwanth.librarymanagement.modules.backup.service.BackupScheduleService;
import com.yashwanth.librarymanagement.modules.backup.service.BackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BackupScheduler {
    private final BackupScheduleService scheduleService;
    private final BackupService backupService;

    @Scheduled(cron = "0 * * * * *")
    public void runDueBackupSchedules() {
        scheduleService.executeDueSchedules();
    }

    @Scheduled(cron = "0 30 2 * * *")
    public void cleanupExpiredBackups() {
        backupService.cleanupExpired("SYSTEM");
    }
}
