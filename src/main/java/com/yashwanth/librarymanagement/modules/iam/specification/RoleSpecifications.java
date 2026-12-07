package com.yashwanth.librarymanagement.modules.iam.specification;

import com.yashwanth.librarymanagement.modules.iam.entity.Role;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class RoleSpecifications {
    public static Specification<Role> activeSearch(String query) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.isFalse(root.get("deleted"));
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
