package com.yashwanth.librarymanagement.modules.integration.repository;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiAuditLog;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApiAuditLogRepository extends JpaRepository<ApiAuditLog, UUID> {
}
