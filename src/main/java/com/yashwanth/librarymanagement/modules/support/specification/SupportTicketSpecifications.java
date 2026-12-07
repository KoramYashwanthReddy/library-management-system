package com.yashwanth.librarymanagement.modules.support.specification;

import com.yashwanth.librarymanagement.modules.support.entity.SupportTicket;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketStatus;
import org.springframework.data.jpa.domain.Specification;

public class SupportTicketSpecifications {
    private SupportTicketSpecifications() {}

    public static Specification<SupportTicket> search(String query, SupportTicketStatus status, String requesterRole,
            String requesterUsername) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("ticketNumber")), like),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("category")), like),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("subject")), like),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), like),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("requesterUsername")), like)));
            }
            if (status != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("status"), status));
            }
            if (requesterRole != null && !requesterRole.isBlank()) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("requesterRole"), requesterRole));
            }
            if (requesterUsername != null && !requesterUsername.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(root.get("requesterUsername"), requesterUsername));
            }
            return predicate;
        };
    }
}
