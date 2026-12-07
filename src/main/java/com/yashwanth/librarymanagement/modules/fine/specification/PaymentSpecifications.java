package com.yashwanth.librarymanagement.modules.fine.specification;

import com.yashwanth.librarymanagement.modules.fine.entity.Payment;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentMethod;
import java.time.LocalDate;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class PaymentSpecifications {
    public static Specification<Payment> search(String query, UUID memberId, UUID fineId, PaymentMethod method,
            LocalDate fromDate, LocalDate toDate) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (memberId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("member").get("id"), memberId));
            }
            if (fineId != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("fine").get("id"), fineId));
            }
            if (method != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("paymentMethod"), method));
            }
            if (fromDate != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.greaterThanOrEqualTo(root.get("paymentDate"), fromDate));
            }
            if (toDate != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.lessThanOrEqualTo(root.get("paymentDate"), toDate));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("paymentNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("receiptNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("transactionReference")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("fine").get("fineNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("member").get("fullName")), pattern)));
            }
            return predicate;
        };
    }
}
