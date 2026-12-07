package com.yashwanth.librarymanagement.modules.notification.validator;

import com.yashwanth.librarymanagement.modules.notification.entity.NotificationStatus;
import com.yashwanth.librarymanagement.modules.notification.exception.NotificationSchedulingException;
import java.time.Instant;
import lombok.experimental.UtilityClass;

@UtilityClass
public class NotificationValidator {
    public static void validateScheduleTime(Instant scheduledTime) {
        if (scheduledTime == null || !scheduledTime.isAfter(Instant.now())) {
            throw new NotificationSchedulingException("Scheduled time must be in the future");
        }
    }

    public static void validateCancelable(NotificationStatus status) {
        if (status == NotificationStatus.SENT || status == NotificationStatus.DELIVERED || status == NotificationStatus.READ) {
            throw new NotificationSchedulingException("Sent notifications cannot be cancelled");
        }
    }
}
