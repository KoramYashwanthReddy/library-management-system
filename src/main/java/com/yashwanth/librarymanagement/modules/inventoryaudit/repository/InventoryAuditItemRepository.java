package com.yashwanth.librarymanagement.modules.inventoryaudit.repository;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAuditItem;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryAuditItemRepository extends JpaRepository<InventoryAuditItem, UUID> {
    Optional<InventoryAuditItem> findByAuditIdAndBarcodeIgnoreCase(UUID auditId, String barcode);
    Optional<InventoryAuditItem> findByAuditIdAndBookCopyId(UUID auditId, UUID bookCopyId);
    long countByAuditId(UUID auditId);
}
