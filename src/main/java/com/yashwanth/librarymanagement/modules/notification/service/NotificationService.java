package com.yashwanth.librarymanagement.modules.notification.service;

import com.yashwanth.librarymanagement.modules.notification.dto.request.CreateNotificationRequest;
import com.yashwanth.librarymanagement.modules.notification.dto.request.ScheduleNotificationRequest;
import com.yashwanth.librarymanagement.modules.notification.dto.response.NotificationResponse;
import com.yashwanth.librarymanagement.modules.notification.dto.response.NotificationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.notification.dto.response.PagedNotificationResponse;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationChannel;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationPriority;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationStatus;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationType;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface NotificationService {
    NotificationResponse create(CreateNotificationRequest request, String actor);
    NotificationResponse send(CreateNotificationRequest request, String actor);
    NotificationResponse schedule(ScheduleNotificationRequest request, String actor);
    PagedNotificationResponse search(String query, UUID memberId, NotificationType type, NotificationStatus status,
            NotificationChannel channel, NotificationPriority priority, Instant from, Instant to, Pageable pageable);
    NotificationResponse get(UUID id);
    NotificationResponse cancel(UUID id, String actor);
    NotificationResponse markRead(UUID id, String actor);
    List<NotificationResponse> getByMember(UUID memberId);
    NotificationStatisticsResponse statistics();
    int dispatchScheduled();
    int retryFailed();
}
