package com.yashwanth.librarymanagement.modules.notification.specification;

import com.yashwanth.librarymanagement.modules.notification.entity.Notification;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationChannel;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationPriority;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationStatus;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationType;
import java.time.Instant;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class NotificationSpecifications {
    public static Specification<Notification> search(String query, UUID memberId, NotificationType type,
            NotificationStatus status, NotificationChannel channel, NotificationPriority priority, Instant from, Instant to) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (memberId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("member").get("id"), memberId));
            }
            if (type != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("notificationType"), type));
            }
            if (status != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("status"), status));
            }
            if (channel != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("channel"), channel));
            }
            if (priority != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("priority"), priority));
            }
            if (from != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.greaterThanOrEqualTo(root.get("createdAt"), from));
            }
            if (to != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.lessThanOrEqualTo(root.get("createdAt"), to));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("notificationNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("recipient")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("subject")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("message")), pattern)));
            }
            return predicate;
        };
    }
}
