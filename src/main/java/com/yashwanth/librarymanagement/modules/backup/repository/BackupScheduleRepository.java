package com.yashwanth.librarymanagement.modules.backup.repository;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupSchedule;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BackupScheduleRepository extends JpaRepository<BackupSchedule, UUID> {
    List<BackupSchedule> findByEnabledTrue();
}
