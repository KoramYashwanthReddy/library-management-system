package com.yashwanth.librarymanagement.modules.backup.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "library_backup_schedules", indexes = {
        @Index(name = "idx_library_backup_schedules_enabled", columnList = "enabled"),
        @Index(name = "idx_library_backup_schedules_next", columnList = "next_execution")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BackupSchedule {
    @Id
    private UUID id;

    @Column(name = "schedule_name", nullable = false, length = 160)
    private String scheduleName;

    @Enumerated(EnumType.STRING)
    @Column(name = "backup_type", nullable = false, length = 30)
    private BackupType backupType;

    @Column(name = "cron_expression", nullable = false, length = 120)
    private String cronExpression;

    @Column(nullable = false)
    private boolean enabled;

    @Column(name = "last_execution")
    private Instant lastExecution;

    @Column(name = "next_execution")
    private Instant nextExecution;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        backupType = backupType == null ? BackupType.FULL : backupType;
    }
}
