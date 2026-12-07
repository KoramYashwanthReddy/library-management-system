package com.yashwanth.librarymanagement.modules.backup.repository;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupJob;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupStatus;
import java.util.Collection;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface BackupJobRepository extends JpaRepository<BackupJob, UUID>, JpaSpecificationExecutor<BackupJob> {
    boolean existsByBackupNumberIgnoreCase(String backupNumber);
    boolean existsByStatusIn(Collection<BackupStatus> statuses);
    long countByStatus(BackupStatus status);

    @Query("select coalesce(sum(j.backupSize), 0) from BackupJob j where j.status = 'COMPLETED'")
    long totalStorageUsed();

    @Query("select j.status, count(j) from BackupJob j group by j.status")
    java.util.List<Object[]> countByStatusGroup();

    @Query("select j.backupType, count(j) from BackupJob j group by j.backupType")
    java.util.List<Object[]> countByTypeGroup();

    @Query("select coalesce(avg(j.compressionRatio), 0) from BackupJob j where j.status = 'COMPLETED'")
    double averageCompressionRatio();
}
