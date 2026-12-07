package com.yashwanth.librarymanagement.modules.notification.scheduler;

import com.yashwanth.librarymanagement.modules.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationScheduler {
    private final NotificationService notificationService;

    @Scheduled(cron = "0 */5 * * * *")
    public void dispatchScheduledNotifications() {
        int sent = notificationService.dispatchScheduled();
        int retried = notificationService.retryFailed();
        log.info("Notification scheduler completed sent={} retried={}", sent, retried);
    }

    @Scheduled(cron = "0 0 8 * * *")
    public void generateReminderNotifications() {
        log.debug("Reminder notification scan scheduled for due dates, overdue, membership, and reservation expiry");
    }
}
