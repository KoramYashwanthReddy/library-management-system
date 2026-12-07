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
@Table(name = "library_backup_verifications", indexes = {
        @Index(name = "idx_library_backup_verifications_job", columnList = "backup_job_id"),
        @Index(name = "idx_library_backup_verifications_verified", columnList = "verified")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BackupVerification {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "backup_job_id", nullable = false)
    private BackupJob backupJob;

    @Column(nullable = false)
    private boolean verified;

    @Column(name = "verification_time", nullable = false)
    private Instant verificationTime;

    @Column(name = "checksum_matched", nullable = false)
    private boolean checksumMatched;

    @Column(name = "integrity_passed", nullable = false)
    private boolean integrityPassed;

    @Column(name = "verified_by", nullable = false, length = 120)
    private String verifiedBy;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        verificationTime = verificationTime == null ? Instant.now() : verificationTime;
    }
}
