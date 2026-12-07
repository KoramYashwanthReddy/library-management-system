package com.yashwanth.librarymanagement.modules.branch.specification;

import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchType;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

public final class LibraryBranchSpecifications {
    private LibraryBranchSpecifications() {}

    public static Specification<LibraryBranch> search(String query, BranchType branchType, BranchStatus status, String city,
            String country, UUID managerId, Boolean includeDeleted) {
        return (root, criteriaQuery, builder) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicates.add(builder.isFalse(root.get("deleted")));
            }
            if (query != null && !query.isBlank()) {
                String like = "%" + query.trim().toLowerCase() + "%";
                predicates.add(builder.or(
                        builder.like(builder.lower(root.get("branchCode")), like),
                        builder.like(builder.lower(root.get("branchName")), like),
                        builder.like(builder.lower(root.get("shortName")), like),
                        builder.like(builder.lower(root.get("city")), like),
                        builder.like(builder.lower(root.get("country")), like)));
            }
            if (branchType != null) {
                predicates.add(builder.equal(root.get("branchType"), branchType));
            }
            if (status != null) {
                predicates.add(builder.equal(root.get("status"), status));
            }
            if (city != null && !city.isBlank()) {
                predicates.add(builder.equal(builder.lower(root.get("city")), city.trim().toLowerCase()));
            }
            if (country != null && !country.isBlank()) {
                predicates.add(builder.equal(builder.lower(root.get("country")), country.trim().toLowerCase()));
            }
            if (managerId != null) {
                predicates.add(builder.equal(root.get("manager").get("id"), managerId));
            }
            return builder.and(predicates.toArray(Predicate[]::new));
        };
    }
}
