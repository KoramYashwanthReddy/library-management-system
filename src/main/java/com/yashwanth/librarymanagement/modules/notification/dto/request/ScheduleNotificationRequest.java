package com.yashwanth.librarymanagement.modules.notification.dto.request;

import com.yashwanth.librarymanagement.modules.notification.entity.NotificationChannel;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationPriority;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public record ScheduleNotificationRequest(
        UUID memberId,
        @NotBlank @Email @Size(max = 254) String recipient,
        @NotNull NotificationType notificationType,
        @NotNull NotificationChannel channel,
        @Size(max = 100) String templateCode,
        Map<String, String> variables,
        @Size(max = 300) String subject,
        @Size(max = 5000) String message,
        NotificationPriority priority,
        @NotNull @Future Instant scheduledTime) {}
