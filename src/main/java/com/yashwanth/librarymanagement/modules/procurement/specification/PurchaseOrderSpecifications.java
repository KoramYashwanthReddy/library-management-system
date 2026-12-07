package com.yashwanth.librarymanagement.modules.procurement.specification;

import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrder;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderStatus;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

public final class PurchaseOrderSpecifications {
    private PurchaseOrderSpecifications() {}

    public static Specification<PurchaseOrder> search(String query, String orderNumber, UUID vendorId,
            UUID branchId, PurchaseOrderStatus status, LocalDate from, LocalDate to) {
        return (root, criteriaQuery, cb) -> {
            var predicate = cb.conjunction();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.toLowerCase() + "%";
                predicate = cb.and(predicate, cb.or(
                        cb.like(cb.lower(root.get("orderNumber")), like),
                        cb.like(cb.lower(root.get("vendor").get("name")), like),
                        cb.like(cb.lower(root.join("items").get("bookTitle")), like),
                        cb.like(cb.lower(root.join("items").get("isbn")), like)));
                criteriaQuery.distinct(true);
            }
            if (orderNumber != null && !orderNumber.isBlank()) {
                predicate = cb.and(predicate, cb.equal(cb.lower(root.get("orderNumber")), orderNumber.toLowerCase()));
            }
            if (vendorId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("vendor").get("id"), vendorId));
            }
            if (branchId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("purchaseRequest").get("branch").get("id"), branchId));
            }
            if (status != null) {
                predicate = cb.and(predicate, cb.equal(root.get("status"), status));
            }
            if (from != null) {
                predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("orderDate"), from));
            }
            if (to != null) {
                predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("orderDate"), to));
            }
            return predicate;
        };
    }
}
