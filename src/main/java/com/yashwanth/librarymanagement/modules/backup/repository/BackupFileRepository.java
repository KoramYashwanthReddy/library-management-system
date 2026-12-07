package com.yashwanth.librarymanagement.modules.backup.repository;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupFile;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BackupFileRepository extends JpaRepository<BackupFile, UUID> {
    Optional<BackupFile> findFirstByBackupJobIdAndDeletedFalseOrderByCreatedAtDesc(UUID backupJobId);
    List<BackupFile> findByRetentionUntilBeforeAndDeletedFalse(LocalDate date);
}
