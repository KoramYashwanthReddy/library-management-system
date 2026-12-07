package com.yashwanth.librarymanagement.modules.administration.entity;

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
        name = "library_system_configurations",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_config_key", columnNames = "configuration_key"),
        indexes = {
                @Index(name = "idx_library_config_key", columnList = "configuration_key"),
                @Index(name = "idx_library_config_category", columnList = "configuration_category"),
                @Index(name = "idx_library_config_editable", columnList = "editable"),
                @Index(name = "idx_library_config_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class SystemConfiguration {
    @Id
    private UUID id;

    @Column(name = "configuration_key", nullable = false, length = 160)
    private String configurationKey;

    @Column(name = "configuration_value", nullable = false, length = 4_000)
    private String configurationValue;

    @Enumerated(EnumType.STRING)
    @Column(name = "configuration_category", nullable = false, length = 40)
    private ConfigurationCategory category;

    @Enumerated(EnumType.STRING)
    @Column(name = "data_type", nullable = false, length = 40)
    private ConfigurationDataType dataType;

    @Column(length = 1_000)
    private String description;

    @Column(name = "default_value", length = 4_000)
    private String defaultValue;

    @Column(nullable = false)
    private boolean editable;

    @Column(nullable = false)
    private boolean encrypted;

    @Column(name = "validation_rule", length = 1_000)
    private String validationRule;

    @Column(nullable = false)
    private boolean deleted;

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
        category = category == null ? ConfigurationCategory.SYSTEM : category;
        dataType = dataType == null ? ConfigurationDataType.STRING : dataType;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
