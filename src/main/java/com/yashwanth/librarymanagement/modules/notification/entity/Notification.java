package com.yashwanth.librarymanagement.modules.notification.entity;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@Entity
@Table(
        name = "library_notifications",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_notifications_number", columnNames = "notification_number"),
        indexes = {
                @Index(name = "idx_library_notifications_member", columnList = "member_id"),
                @Index(name = "idx_library_notifications_type", columnList = "notification_type"),
                @Index(name = "idx_library_notifications_channel", columnList = "channel"),
                @Index(name = "idx_library_notifications_status", columnList = "status"),
                @Index(name = "idx_library_notifications_priority", columnList = "priority"),
                @Index(name = "idx_library_notifications_scheduled", columnList = "scheduled_time")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Notification {
    @Id
    private UUID id;

    @Column(name = "notification_number", nullable = false, length = 80)
    private String notificationNumber;

    @Column(nullable = false, length = 254)
    private String recipient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id")
    private Member member;

    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", nullable = false, length = 40)
    private NotificationType notificationType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private NotificationChannel channel;

    @Column(nullable = false, length = 300)
    private String subject;

    @Column(nullable = false, length = 5_000)
    private String message;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id")
    private NotificationTemplate template;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private NotificationPriority priority;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private NotificationStatus status;

    private Instant scheduledTime;
    private Instant sentTime;
    private Instant deliveredTime;
    private Instant readTime;

    @Column(length = 1_500)
    private String failureReason;

    @Column(nullable = false)
    private int retryCount;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Column(length = 100)
    private String createdBy;

    @Column(length = 100)
    private String updatedBy;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        priority = priority == null ? NotificationPriority.NORMAL : priority;
        status = status == null ? NotificationStatus.PENDING : status;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
