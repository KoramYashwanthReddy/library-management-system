package com.yashwanth.librarymanagement.modules.administration.specification;

import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationCategory;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationDataType;
import com.yashwanth.librarymanagement.modules.administration.entity.SystemConfiguration;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class SystemConfigurationSpecifications {
    public static Specification<SystemConfiguration> search(String query, ConfigurationCategory category,
            ConfigurationDataType dataType, Boolean editable, Boolean encrypted, Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (category != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("category"), category));
            }
            if (dataType != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("dataType"), dataType));
            }
            if (editable != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("editable"), editable));
            }
            if (encrypted != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("encrypted"), encrypted));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("configurationKey")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern)));
            }
            return predicate;
        };
    }
}
