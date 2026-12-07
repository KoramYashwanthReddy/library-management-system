package com.yashwanth.librarymanagement.modules.integration.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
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
@Table(name = "library_api_usage_logs", indexes = {
        @Index(name = "idx_library_api_usage_client", columnList = "api_client_id"),
        @Index(name = "idx_library_api_usage_endpoint", columnList = "endpoint"),
        @Index(name = "idx_library_api_usage_status", columnList = "status_code"),
        @Index(name = "idx_library_api_usage_timestamp", columnList = "timestamp")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class ApiUsageLog {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "api_client_id", nullable = false)
    private ApiClient apiClient;

    @Column(nullable = false, length = 500)
    private String endpoint;

    @Column(name = "http_method", nullable = false, length = 20)
    private String httpMethod;

    @Column(name = "status_code", nullable = false)
    private int statusCode;

    @Column(name = "response_time", nullable = false)
    private long responseTime;

    @Column(name = "request_size", nullable = false)
    private long requestSize;

    @Column(name = "response_size", nullable = false)
    private long responseSize;

    @Column(name = "ip_address", nullable = false, length = 80)
    private String ipAddress;

    @Column(nullable = false)
    private Instant timestamp;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        timestamp = timestamp == null ? Instant.now() : timestamp;
    }
}
