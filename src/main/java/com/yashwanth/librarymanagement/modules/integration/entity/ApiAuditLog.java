package com.yashwanth.librarymanagement.modules.integration.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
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
@Table(name = "library_api_audit_logs", indexes = {
        @Index(name = "idx_library_api_audit_action", columnList = "action"),
        @Index(name = "idx_library_api_audit_resource", columnList = "resource"),
        @Index(name = "idx_library_api_audit_timestamp", columnList = "timestamp")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class ApiAuditLog {
    @Id
    private UUID id;

    @Column(nullable = false, length = 120)
    private String action;

    @Column(name = "performed_by", nullable = false, length = 120)
    private String performedBy;

    @Column(nullable = false, length = 120)
    private String resource;

    @Column(name = "resource_id", length = 100)
    private String resourceId;

    @Column(length = 2_000)
    private String details;

    @Column(nullable = false)
    private Instant timestamp;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        timestamp = timestamp == null ? Instant.now() : timestamp;
    }
}
