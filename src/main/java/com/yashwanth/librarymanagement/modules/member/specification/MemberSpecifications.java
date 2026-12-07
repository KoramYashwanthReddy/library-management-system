package com.yashwanth.librarymanagement.modules.member.specification;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import lombok.experimental.UtilityClass;
import org.springframework.data.jpa.domain.Specification;

@UtilityClass
public class MemberSpecifications {
    public static Specification<Member> search(String query, String department, String course, MembershipStatus status,
            MemberType memberType, Boolean includeDeleted) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicate = criteriaBuilder.conjunction();
            if (!Boolean.TRUE.equals(includeDeleted)) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.isFalse(root.get("deleted")));
            }
            if (department != null && !department.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("department")), department.toLowerCase()));
            }
            if (course != null && !course.isBlank()) {
                predicate = criteriaBuilder.and(predicate,
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("course")), course.toLowerCase()));
            }
            if (status != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("status"), status));
            }
            if (memberType != null) {
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.equal(root.get("memberType"), memberType));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.toLowerCase() + "%";
                predicate = criteriaBuilder.and(predicate, criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("membershipNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("memberCode")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("fullName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("email")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("phoneNumber")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("department")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("course")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("employeeId")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("admissionNumber")), pattern)));
            }
            return predicate;
        };
    }
}
