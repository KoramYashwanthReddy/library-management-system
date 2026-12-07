package com.yashwanth.librarymanagement.modules.notification.dto.response;

import com.yashwanth.librarymanagement.modules.member.dto.response.MemberSummaryResponse;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationChannel;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationPriority;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationStatus;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationType;
import java.time.Instant;
import java.util.UUID;

public record NotificationResponse(
        UUID id,
        String notificationNumber,
        String recipient,
        MemberSummaryResponse member,
        NotificationType notificationType,
        NotificationChannel channel,
        String subject,
        String message,
        NotificationTemplateResponse template,
        NotificationPriority priority,
        NotificationStatus status,
        Instant scheduledTime,
        Instant sentTime,
        Instant deliveredTime,
        Instant readTime,
        String failureReason,
        int retryCount,
        Instant createdAt,
        Instant updatedAt) {}
