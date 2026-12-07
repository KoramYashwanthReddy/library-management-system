package com.yashwanth.librarymanagement.modules.backup.entity;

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
import jakarta.persistence.Table;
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
@Table(name = "library_backup_files", indexes = {
        @Index(name = "idx_library_backup_files_job", columnList = "backup_job_id"),
        @Index(name = "idx_library_backup_files_checksum", columnList = "checksum"),
        @Index(name = "idx_library_backup_files_retention", columnList = "retention_until"),
        @Index(name = "idx_library_backup_files_deleted", columnList = "deleted")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BackupFile {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "backup_job_id", nullable = false)
    private BackupJob backupJob;

    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "file_path", nullable = false, length = 1_000)
    private String filePath;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    @Column(nullable = false, length = 128)
    private String checksum;

    @Column(nullable = false)
    private boolean encrypted;

    @Column(nullable = false)
    private boolean compressed;

    @Enumerated(EnumType.STRING)
    @Column(name = "storage_provider", nullable = false, length = 40)
    private StorageProvider storageProvider;

    @Column(name = "retention_until", nullable = false)
    private LocalDate retentionUntil;

    @Column(nullable = false)
    private boolean deleted;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? Instant.now() : createdAt;
        storageProvider = storageProvider == null ? StorageProvider.LOCAL : storageProvider;
    }
}
