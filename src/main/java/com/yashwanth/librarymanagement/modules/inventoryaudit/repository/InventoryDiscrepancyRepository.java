package com.yashwanth.librarymanagement.modules.inventoryaudit.repository;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.DiscrepancyType;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryDiscrepancy;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryDiscrepancyRepository extends JpaRepository<InventoryDiscrepancy, UUID> {
    List<InventoryDiscrepancy> findByAuditId(UUID auditId);
    long countByDiscrepancyType(DiscrepancyType discrepancyType);
}
