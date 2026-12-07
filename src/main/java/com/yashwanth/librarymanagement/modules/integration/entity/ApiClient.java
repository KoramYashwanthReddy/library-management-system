package com.yashwanth.librarymanagement.modules.integration.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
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
@Table(name = "library_api_clients",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_api_clients_client_id", columnNames = "client_id"),
        indexes = {
                @Index(name = "idx_library_api_clients_client_id", columnList = "client_id"),
                @Index(name = "idx_library_api_clients_status", columnList = "status"),
                @Index(name = "idx_library_api_clients_org", columnList = "organization")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class ApiClient {
    @Id
    private UUID id;

    @Column(name = "client_id", nullable = false, length = 100)
    private String clientId;

    @Column(name = "client_name", nullable = false, length = 180)
    private String clientName;

    @Column(nullable = false, length = 180)
    private String organization;

    @Column(nullable = false, length = 180)
    private String email;

    @Column(name = "contact_person", nullable = false, length = 160)
    private String contactPerson;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ApiClientStatus status;

    @Column(length = 2_000)
    private String description;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "apiClient", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ApiKey> apiKeys = new ArrayList<>();

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        status = status == null ? ApiClientStatus.ACTIVE : status;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
