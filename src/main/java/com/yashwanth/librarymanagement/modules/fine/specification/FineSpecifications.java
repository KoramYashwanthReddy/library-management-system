package com.yashwanth.librarymanagement.modules.fine.specification;

import com.yashwanth.librarymanagement.modules.fine.entity.Fine;
import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentStatus;
import java.time.LocalDate;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class FineSpecifications {
    public static Specification<Fine> search(String query, UUID memberId, UUID bookId, FineStatus fineStatus,
            FineType fineType, PaymentStatus paymentStatus, LocalDate fromDate, LocalDate toDate, Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (memberId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("member").get("id"), memberId));
            }
            if (bookId != null) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(root.get("bookCopy").get("book").get("id"), bookId));
            }
            if (fineStatus != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("fineStatus"), fineStatus));
            }
            if (fineType != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("fineType"), fineType));
            }
            if (paymentStatus != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("paymentStatus"), paymentStatus));
            }
            if (fromDate != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.greaterThanOrEqualTo(root.get("dueDate"), fromDate));
            }
            if (toDate != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.lessThanOrEqualTo(root.get("dueDate"), toDate));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("fineNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("reason")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("member").get("fullName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("bookCopy").get("barcode")), pattern)));
            }
            return predicate;
        };
    }
}
