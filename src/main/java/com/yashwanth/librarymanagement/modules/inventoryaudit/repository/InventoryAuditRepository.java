package com.yashwanth.librarymanagement.modules.inventoryaudit.repository;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAudit;
import java.util.Collection;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface InventoryAuditRepository extends JpaRepository<InventoryAudit, UUID>, JpaSpecificationExecutor<InventoryAudit> {
    boolean existsByAuditNumberIgnoreCase(String auditNumber);
    boolean existsByBranchIdAndAuditStatusIn(UUID branchId, Collection<AuditStatus> statuses);
    long countByAuditStatus(AuditStatus auditStatus);
}
