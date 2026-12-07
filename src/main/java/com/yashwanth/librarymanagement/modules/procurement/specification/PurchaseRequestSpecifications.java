package com.yashwanth.librarymanagement.modules.procurement.specification;

import com.yashwanth.librarymanagement.modules.procurement.entity.Priority;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequest;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

public final class PurchaseRequestSpecifications {
    private PurchaseRequestSpecifications() {}

    public static Specification<PurchaseRequest> search(String query, String requestNumber, UUID branchId,
            PurchaseRequestStatus status, Priority priority, LocalDate from, LocalDate to, String createdBy) {
        return (root, criteriaQuery, cb) -> {
            var predicate = cb.conjunction();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.toLowerCase() + "%";
                predicate = cb.and(predicate, cb.or(
                        cb.like(cb.lower(root.get("requestNumber")), like),
                        cb.like(cb.lower(root.get("justification")), like),
                        cb.like(cb.lower(root.join("items").get("bookTitle")), like),
                        cb.like(cb.lower(root.join("items").get("isbn")), like)));
                criteriaQuery.distinct(true);
            }
            if (requestNumber != null && !requestNumber.isBlank()) {
                predicate = cb.and(predicate, cb.equal(cb.lower(root.get("requestNumber")), requestNumber.toLowerCase()));
            }
            if (branchId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("branch").get("id"), branchId));
            }
            if (status != null) {
                predicate = cb.and(predicate, cb.equal(root.get("status"), status));
            }
            if (priority != null) {
                predicate = cb.and(predicate, cb.equal(root.get("priority"), priority));
            }
            if (from != null) {
                predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("requestDate"), from));
            }
            if (to != null) {
                predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("requestDate"), to));
            }
            if (createdBy != null && !createdBy.isBlank()) {
                predicate = cb.and(predicate, cb.equal(cb.lower(root.get("createdBy")), createdBy.toLowerCase()));
            }
            return predicate;
        };
    }
}
