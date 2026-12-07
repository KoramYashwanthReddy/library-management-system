package com.yashwanth.librarymanagement.modules.disposal.specification;

import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalStatus;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

public final class DisposalSpecifications {
    private DisposalSpecifications() {}

    public static Specification<BookDisposalRequest> search(String query, DisposalStatus status, UUID branchId,
            String requestedBy, String approvedBy, LocalDate from, LocalDate to) {
        return (root, cq, cb) -> {
            var predicate = cb.conjunction();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.toLowerCase() + "%";
                var item = root.join("items");
                predicate = cb.and(predicate, cb.or(
                        cb.like(cb.lower(root.get("requestNumber")), like),
                        cb.like(cb.lower(item.get("isbn")), like),
                        cb.like(cb.lower(item.get("accessionNumber")), like),
                        cb.like(cb.lower(item.get("book").get("title")), like)));
                cq.distinct(true);
            }
            if (status != null) predicate = cb.and(predicate, cb.equal(root.get("status"), status));
            if (branchId != null) predicate = cb.and(predicate, cb.equal(root.get("branch").get("id"), branchId));
            if (requestedBy != null && !requestedBy.isBlank()) predicate = cb.and(predicate, cb.equal(cb.lower(root.get("requestedBy").get("username")), requestedBy.toLowerCase()));
            if (approvedBy != null && !approvedBy.isBlank()) predicate = cb.and(predicate, cb.equal(cb.lower(root.get("approvedBy")), approvedBy.toLowerCase()));
            if (from != null) predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("requestDate"), from));
            if (to != null) predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("requestDate"), to));
            return predicate;
        };
    }
}
