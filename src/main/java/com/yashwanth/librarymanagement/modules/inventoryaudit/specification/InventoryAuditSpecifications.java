package com.yashwanth.librarymanagement.modules.inventoryaudit.specification;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditType;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.InventoryAudit;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

public final class InventoryAuditSpecifications {
    private InventoryAuditSpecifications() {}

    public static Specification<InventoryAudit> search(String query, UUID branchId, AuditStatus status,
            AuditType type, LocalDate from, LocalDate to) {
        return (root, cq, cb) -> {
            var predicate = cb.conjunction();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.toLowerCase() + "%";
                var item = root.join("items");
                predicate = cb.and(predicate, cb.or(
                        cb.like(cb.lower(root.get("auditNumber")), like),
                        cb.like(cb.lower(root.get("auditName")), like),
                        cb.like(cb.lower(item.get("book").get("title")), like),
                        cb.like(cb.lower(item.get("isbn")), like),
                        cb.like(cb.lower(item.get("barcode")), like),
                        cb.like(cb.lower(item.get("accessionNumber")), like)));
                cq.distinct(true);
            }
            if (branchId != null) predicate = cb.and(predicate, cb.equal(root.get("branch").get("id"), branchId));
            if (status != null) predicate = cb.and(predicate, cb.equal(root.get("auditStatus"), status));
            if (type != null) predicate = cb.and(predicate, cb.equal(root.get("auditType"), type));
            if (from != null) predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("scheduledDate"), from));
            if (to != null) predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("scheduledDate"), to));
            return predicate;
        };
    }
}
