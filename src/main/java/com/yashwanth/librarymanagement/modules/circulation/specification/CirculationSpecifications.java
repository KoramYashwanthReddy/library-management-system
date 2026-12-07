package com.yashwanth.librarymanagement.modules.circulation.specification;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationTransaction;
import java.time.LocalDate;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class CirculationSpecifications {
    public static Specification<CirculationTransaction> search(String query, UUID memberId, UUID bookId, String barcode,
            LocalDate issueDate, LocalDate returnDate, CirculationStatus status, Boolean overdue, Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (memberId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("member").get("id"), memberId));
            }
            if (bookId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("book").get("id"), bookId));
            }
            if (barcode != null && !barcode.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("bookCopy").get("barcode")), barcode.toLowerCase()));
            }
            if (issueDate != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("issueDate"), issueDate));
            }
            if (returnDate != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("returnDate"), returnDate));
            }
            if (status != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("transactionStatus"), status));
            }
            if (Boolean.TRUE.equals(overdue)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.lessThan(root.get("dueDate"), LocalDate.now()),
                        root.get("transactionStatus").in(CirculationStatus.ISSUED, CirculationStatus.RENEWED, CirculationStatus.OVERDUE));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("transactionNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("member").get("fullName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("book").get("title")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("bookCopy").get("barcode")), pattern)));
            }
            return predicate;
        };
    }
}
