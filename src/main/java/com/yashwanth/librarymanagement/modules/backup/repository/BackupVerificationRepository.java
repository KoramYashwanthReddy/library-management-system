package com.yashwanth.librarymanagement.modules.backup.repository;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupVerification;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BackupVerificationRepository extends JpaRepository<BackupVerification, UUID> {
    long countByVerifiedTrue();
}
