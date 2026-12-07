package com.yashwanth.librarymanagement.modules.backup.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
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
@Table(name = "library_backup_jobs",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_backup_jobs_number", columnNames = "backup_number"),
        indexes = {
                @Index(name = "idx_library_backup_jobs_number", columnList = "backup_number"),
                @Index(name = "idx_library_backup_jobs_type", columnList = "backup_type"),
                @Index(name = "idx_library_backup_jobs_status", columnList = "status"),
                @Index(name = "idx_library_backup_jobs_created_by", columnList = "created_by"),
                @Index(name = "idx_library_backup_jobs_started", columnList = "started_at")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BackupJob {
    @Id
    private UUID id;

    @Column(name = "backup_number", nullable = false, length = 80)
    private String backupNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "backup_type", nullable = false, length = 30)
    private BackupType backupType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private BackupStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "trigger_type", nullable = false, length = 30)
    private TriggerType triggerType;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "backup_size", nullable = false)
    private long backupSize;

    @Column(name = "compression_ratio", nullable = false)
    private double compressionRatio;

    @Column(nullable = false)
    private boolean encrypted;

    @Column(length = 128)
    private String checksum;

    @Column(name = "storage_location", length = 1_000)
    private String storageLocation;

    @Column(name = "created_by", nullable = false, length = 120)
    private String createdBy;

    @Column(length = 1_500)
    private String remarks;

    @OneToMany(mappedBy = "backupJob", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<BackupFile> files = new ArrayList<>();

    @OneToMany(mappedBy = "backupJob", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<BackupHistory> history = new ArrayList<>();

    @OneToMany(mappedBy = "backupJob", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<BackupVerification> verifications = new ArrayList<>();

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        status = status == null ? BackupStatus.PENDING : status;
        triggerType = triggerType == null ? TriggerType.MANUAL : triggerType;
        backupType = backupType == null ? BackupType.FULL : backupType;
    }

    public void addHistory(BackupHistory event) {
        history.add(event);
        event.setBackupJob(this);
    }

    public void addFile(BackupFile file) {
        files.add(file);
        file.setBackupJob(this);
    }

    public void addVerification(BackupVerification verification) {
        verifications.add(verification);
        verification.setBackupJob(this);
    }
}
