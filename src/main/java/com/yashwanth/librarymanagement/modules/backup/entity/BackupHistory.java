package com.yashwanth.librarymanagement.modules.backup.entity;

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
@Table(name = "library_backup_history", indexes = {
        @Index(name = "idx_library_backup_history_job", columnList = "backup_job_id"),
        @Index(name = "idx_library_backup_history_event", columnList = "event"),
        @Index(name = "idx_library_backup_history_time", columnList = "event_time")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BackupHistory {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "backup_job_id", nullable = false)
    private BackupJob backupJob;

    @Column(nullable = false, length = 120)
    private String event;

    @Column(name = "event_time", nullable = false)
    private Instant eventTime;

    @Column(name = "performed_by", nullable = false, length = 120)
    private String performedBy;

    @Column(length = 1_500)
    private String remarks;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        eventTime = eventTime == null ? Instant.now() : eventTime;
    }
}
