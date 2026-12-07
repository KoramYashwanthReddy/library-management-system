package com.yashwanth.librarymanagement.modules.audit.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@Entity
@Table(
        name = "library_audit_logs",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_audit_number", columnNames = "audit_number"),
        indexes = {
                @Index(name = "idx_library_audit_number", columnList = "audit_number"),
                @Index(name = "idx_library_audit_event_type", columnList = "event_type"),
                @Index(name = "idx_library_audit_module", columnList = "module_name"),
                @Index(name = "idx_library_audit_entity", columnList = "entity_name,entity_id"),
                @Index(name = "idx_library_audit_user", columnList = "user_id"),
                @Index(name = "idx_library_audit_username", columnList = "username"),
                @Index(name = "idx_library_audit_role", columnList = "role"),
                @Index(name = "idx_library_audit_ip", columnList = "ip_address"),
                @Index(name = "idx_library_audit_correlation", columnList = "correlation_id"),
                @Index(name = "idx_library_audit_trace", columnList = "trace_id"),
                @Index(name = "idx_library_audit_severity", columnList = "severity"),
                @Index(name = "idx_library_audit_created", columnList = "created_at")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class AuditLog {
    @Id
    private UUID id;

    @Column(name = "audit_number", nullable = false, length = 80)
    private String auditNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 50)
    private AuditEventType eventType;

    @Column(nullable = false, length = 120)
    private String action;

    @Column(name = "module_name", nullable = false, length = 120)
    private String moduleName;

    @Column(name = "entity_name", length = 120)
    private String entityName;

    @Column(name = "entity_id", length = 120)
    private String entityId;

    @Column(name = "old_value", length = 4_000)
    private String oldValue;

    @Column(name = "new_value", length = 4_000)
    private String newValue;

    @Column(name = "performed_by", length = 160)
    private String performedBy;

    @Column(name = "user_id")
    private UUID userId;

    @Column(length = 120)
    private String username;

    @Column(length = 80)
    private String role;

    @Column(name = "ip_address", length = 80)
    private String ipAddress;

    @Column(name = "user_agent", length = 500)
    private String userAgent;

    @Column(name = "session_id", length = 160)
    private String sessionId;

    @Column(name = "request_uri", length = 500)
    private String requestUri;

    @Column(name = "http_method", length = 20)
    private String httpMethod;

    @Column(name = "response_status")
    private Integer responseStatus;

    @Column(name = "execution_time_ms")
    private Long executionTimeMs;

    @Column(name = "correlation_id", length = 160)
    private String correlationId;

    @Column(name = "trace_id", length = 160)
    private String traceId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private AuditSeverity severity;

    @Column(length = 1_500)
    private String remarks;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        severity = severity == null ? AuditSeverity.INFO : severity;
    }
}
