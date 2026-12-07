package com.yashwanth.librarymanagement.modules.notification.entity;

import com.yashwanth.librarymanagement.common.enums.Language;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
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
        name = "library_notification_templates",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_notification_templates_code_version", columnNames = {"template_code", "version"}),
        indexes = {
                @Index(name = "idx_library_notification_templates_code", columnList = "template_code"),
                @Index(name = "idx_library_notification_templates_active", columnList = "active"),
                @Index(name = "idx_library_notification_templates_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class NotificationTemplate {
    @Id
    private UUID id;

    @Column(name = "template_code", nullable = false, length = 100)
    private String templateCode;

    @Column(nullable = false, length = 160)
    private String templateName;

    @Column(nullable = false, length = 300)
    private String subject;

    @Column(nullable = false, length = 5_000)
    private String body;

    @Column(length = 1_500)
    private String variables;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Language language;

    @Column(nullable = false)
    private boolean active;

    @Column(nullable = false)
    private int version;

    @Column(nullable = false)
    private boolean deleted;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        language = language == null ? Language.ENGLISH : language;
        active = true;
        version = version <= 0 ? 1 : version;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
