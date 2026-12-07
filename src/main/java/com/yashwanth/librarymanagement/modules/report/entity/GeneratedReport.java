package com.yashwanth.librarymanagement.modules.report.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.time.LocalDate;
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
        name = "library_generated_reports",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_generated_reports_number", columnNames = "report_number"),
        indexes = {
                @Index(name = "idx_library_generated_reports_name", columnList = "report_name"),
                @Index(name = "idx_library_generated_reports_type", columnList = "report_type"),
                @Index(name = "idx_library_generated_reports_format", columnList = "export_format"),
                @Index(name = "idx_library_generated_reports_by", columnList = "generated_by"),
                @Index(name = "idx_library_generated_reports_time", columnList = "generated_time"),
                @Index(name = "idx_library_generated_reports_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class GeneratedReport {
    @Id
    private UUID id;

    @Column(name = "report_number", nullable = false, length = 80)
    private String reportNumber;

    @Column(name = "report_name", nullable = false, length = 180)
    private String reportName;

    @Enumerated(EnumType.STRING)
    @Column(name = "report_type", nullable = false, length = 40)
    private ReportType reportType;

    @Enumerated(EnumType.STRING)
    @Column(name = "export_format", nullable = false, length = 20)
    private ExportFormat exportFormat;

    private LocalDate dateFrom;
    private LocalDate dateTo;

    @Column(length = 2_000)
    private String filtersJson;

    @Column(nullable = false, length = 100)
    private String generatedBy;

    @Column(nullable = false)
    private Instant generatedTime;

    @Column(nullable = false, length = 120)
    private String fileName;

    @Column(nullable = false, length = 120)
    private String contentType;

    @Column(nullable = false)
    private long fileSize;

    @Lob
    @Column(nullable = false)
    private byte[] content;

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
        generatedTime = generatedTime == null ? now : generatedTime;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
