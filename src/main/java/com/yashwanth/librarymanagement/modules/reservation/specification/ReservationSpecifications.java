package com.yashwanth.librarymanagement.modules.reservation.specification;

import com.yashwanth.librarymanagement.modules.reservation.entity.Reservation;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import java.time.LocalDate;
import java.util.UUID;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class ReservationSpecifications {
    public static Specification<Reservation> search(String query, UUID memberId, UUID bookId, ReservationStatus status,
            Integer queuePosition, LocalDate reservationDate, Boolean includeDeleted) {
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
            if (status != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("status"), status));
            }
            if (queuePosition != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("queuePosition"), queuePosition));
            }
            if (reservationDate != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("reservationDate"), reservationDate));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("reservationNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("member").get("fullName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("book").get("title")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("book").get("code")), pattern)));
            }
            return predicate;
        };
    }
}
