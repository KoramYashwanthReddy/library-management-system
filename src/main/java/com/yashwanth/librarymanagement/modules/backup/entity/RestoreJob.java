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
@Table(name = "library_restore_jobs",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_restore_jobs_number", columnNames = "restore_number"),
        indexes = {
                @Index(name = "idx_library_restore_jobs_number", columnList = "restore_number"),
                @Index(name = "idx_library_restore_jobs_status", columnList = "status"),
                @Index(name = "idx_library_restore_jobs_file", columnList = "backup_file_id")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class RestoreJob {
    @Id
    private UUID id;

    @Column(name = "restore_number", nullable = false, length = 80)
    private String restoreNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "backup_file_id", nullable = false)
    private BackupFile backupFile;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private RestoreStatus status;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "restored_by", nullable = false, length = 120)
    private String restoredBy;

    @Column(name = "restore_location", nullable = false, length = 1_000)
    private String restoreLocation;

    @Column(length = 1_500)
    private String remarks;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        status = status == null ? RestoreStatus.PENDING : status;
    }
}
