package com.yashwanth.librarymanagement.modules.audit.specification;

import com.yashwanth.librarymanagement.modules.audit.dto.request.AuditSearchRequest;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditLog;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class AuditLogSpecifications {
    public static Specification<AuditLog> search(AuditSearchRequest request) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (request.auditNumber() != null && !request.auditNumber().isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("auditNumber")), request.auditNumber().toLowerCase()));
            }
            if (request.moduleName() != null && !request.moduleName().isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("moduleName")), request.moduleName().toLowerCase()));
            }
            if (request.eventType() != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("eventType"), request.eventType()));
            }
            if (request.severity() != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("severity"), request.severity()));
            }
            if (request.userId() != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("userId"), request.userId()));
            }
            if (request.user() != null && !request.user().isBlank()) {
                String userPattern = "%" + request.user().toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("username")), userPattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("performedBy")), userPattern)));
            }
            if (request.role() != null && !request.role().isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("role")), request.role().toLowerCase()));
            }
            if (request.entityName() != null && !request.entityName().isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("entityName")), request.entityName().toLowerCase()));
            }
            if (request.entityId() != null && !request.entityId().isBlank()) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("entityId"), request.entityId()));
            }
            if (request.from() != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.greaterThanOrEqualTo(root.get("createdAt"), request.from()));
            }
            if (request.to() != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.lessThanOrEqualTo(root.get("createdAt"), request.to()));
            }
            if (request.ipAddress() != null && !request.ipAddress().isBlank()) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("ipAddress"), request.ipAddress()));
            }
            if (request.correlationId() != null && !request.correlationId().isBlank()) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("correlationId"), request.correlationId()));
            }
            if (request.query() != null && !request.query().isBlank()) {
                String pattern = "%" + request.query().toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("auditNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("action")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("moduleName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("entityName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("username")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("remarks")), pattern)));
            }
            return predicate;
        };
    }
}
