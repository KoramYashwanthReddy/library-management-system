package com.yashwanth.librarymanagement.modules.inventory.specification;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class BookCopySpecifications {
    public static Specification<BookCopy> search(String query, UUID bookId, String shelf, String rack,
            InventoryStatus status, BookCondition condition, Boolean available, Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            criteriaQuery.distinct(true);
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (bookId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("book").get("id"), bookId));
            }
            if (shelf != null && !shelf.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("shelf")), shelf.toLowerCase()));
            }
            if (rack != null && !rack.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("rack")), rack.toLowerCase()));
            }
            if (status != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("status"), status));
            }
            if (condition != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("condition"), condition));
            }
            if (available != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("available"), available));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                var book = root.join("book");
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("barcode")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("inventoryNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("rfidTag")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("shelf")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("rack")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(book.get("code")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(book.get("title")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(book.get("isbn13")), pattern)));
            }
            return predicate;
        };
    }
}
