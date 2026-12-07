package com.yashwanth.librarymanagement.modules.audit.repository;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditLog;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID>, JpaSpecificationExecutor<AuditLog> {
    boolean existsByAuditNumberIgnoreCase(String auditNumber);

    long countByEventType(AuditEventType eventType);

    long countByModuleNameIgnoreCase(String moduleName);

    @Query("select coalesce(a.username, a.performedBy, 'system'), count(a.id) from AuditLog a group by coalesce(a.username, a.performedBy, 'system') order by count(a.id) desc")
    List<Object[]> topUsers(Pageable pageable);

    @Query("select a.moduleName, count(a.id) from AuditLog a group by a.moduleName order by count(a.id) desc")
    List<Object[]> moduleCounts(Pageable pageable);
}
