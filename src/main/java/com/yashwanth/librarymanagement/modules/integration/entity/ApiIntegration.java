package com.yashwanth.librarymanagement.modules.integration.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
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
@Table(name = "library_api_integrations", indexes = {
        @Index(name = "idx_library_api_integrations_provider", columnList = "provider"),
        @Index(name = "idx_library_api_integrations_type", columnList = "integration_type"),
        @Index(name = "idx_library_api_integrations_status", columnList = "status")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class ApiIntegration {
    @Id
    private UUID id;

    @Column(name = "integration_name", nullable = false, length = 180)
    private String integrationName;

    @Column(nullable = false, length = 120)
    private String provider;

    @Enumerated(EnumType.STRING)
    @Column(name = "integration_type", nullable = false, length = 40)
    private IntegrationType integrationType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private IntegrationStatus status;

    @Column(length = 4_000)
    private String configuration;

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
        status = status == null ? IntegrationStatus.INACTIVE : status;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
