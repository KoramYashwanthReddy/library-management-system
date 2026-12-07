package com.yashwanth.librarymanagement.modules.notification.repository;

import com.yashwanth.librarymanagement.modules.notification.entity.Notification;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationChannel;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationStatus;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface NotificationRepository extends JpaRepository<Notification, UUID>, JpaSpecificationExecutor<Notification> {
    boolean existsByNotificationNumberIgnoreCase(String notificationNumber);

    List<Notification> findByMemberId(UUID memberId);

    List<Notification> findByStatusAndScheduledTimeLessThanEqual(NotificationStatus status, Instant now);

    List<Notification> findByStatusAndRetryCountLessThan(NotificationStatus status, int maxRetryCount);

    long countByStatus(NotificationStatus status);

    long countByChannel(NotificationChannel channel);

    long countByStatusIn(Collection<NotificationStatus> statuses);
}
