package com.yashwanth.librarymanagement.modules.category.specification;

import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.category.entity.Category;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class CategorySpecifications {
    public static Specification<Category> search(String query, Status status, UUID parentId, Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (status != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("status"), status));
            }
            if (parentId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("parent").get("id"), parentId));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("code")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern)));
            }
            return predicate;
        };
    }
}
