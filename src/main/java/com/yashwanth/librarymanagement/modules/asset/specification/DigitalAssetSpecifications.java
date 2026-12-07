package com.yashwanth.librarymanagement.modules.asset.specification;

import com.yashwanth.librarymanagement.modules.asset.entity.AssetCategory;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetVisibility;
import com.yashwanth.librarymanagement.modules.asset.entity.DigitalAsset;
import java.time.Instant;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class DigitalAssetSpecifications {
    public static Specification<DigitalAsset> search(String query, AssetCategory category, UUID bookId, UUID memberId,
            UUID authorId, String uploadedBy, String fileType, AssetVisibility visibility, Instant from, Instant to,
            Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (category != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("assetCategory"), category));
            }
            if (bookId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("book").get("id"), bookId));
            }
            if (memberId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("member").get("id"), memberId));
            }
            if (authorId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("author").get("id"), authorId));
            }
            if (uploadedBy != null && !uploadedBy.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("uploadedBy")), uploadedBy.toLowerCase()));
            }
            if (fileType != null && !fileType.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("fileExtension")), fileType.toLowerCase()));
            }
            if (visibility != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("visibility"), visibility));
            }
            if (from != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.greaterThanOrEqualTo(root.get("createdAt"), from));
            }
            if (to != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.lessThanOrEqualTo(root.get("createdAt"), to));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("assetNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("originalFileName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("assetType")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("remarks")), pattern)));
            }
            return predicate;
        };
    }
}
