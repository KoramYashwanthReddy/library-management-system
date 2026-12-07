package com.yashwanth.librarymanagement.modules.backup.repository;

import com.yashwanth.librarymanagement.modules.backup.entity.RestoreJob;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RestoreJobRepository extends JpaRepository<RestoreJob, UUID> {
    boolean existsByRestoreNumberIgnoreCase(String restoreNumber);
}
