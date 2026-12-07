package com.yashwanth.librarymanagement.modules.iam.specification;

import com.yashwanth.librarymanagement.modules.iam.entity.Permission;
import com.yashwanth.librarymanagement.modules.iam.entity.PermissionCategory;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class PermissionSpecifications {
    public static Specification<Permission> activeSearch(String query, PermissionCategory category) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.isFalse(root.get("deleted"));
            if (category != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("category"), category));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("code")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), pattern)));
            }
            return predicate;
        };
    }
}
