package com.yashwanth.librarymanagement.modules.member.repository;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface MemberRepository extends JpaRepository<Member, UUID>, JpaSpecificationExecutor<Member> {
    boolean existsByMembershipNumberIgnoreCase(String membershipNumber);

    boolean existsByMemberCodeIgnoreCase(String memberCode);

    boolean existsByEmailIgnoreCaseAndDeletedFalse(String email);

    Optional<Member> findByUserUsernameIgnoreCaseAndDeletedFalse(String username);

    Optional<Member> findByUserIdAndDeletedFalse(UUID userId);

    Optional<Member> findByEmailIgnoreCaseAndDeletedFalse(String email);

    long countByDeletedFalse();

    long countByStatusAndDeletedFalse(MembershipStatus status);

    long countByMemberTypeAndDeletedFalse(MemberType memberType);

    long countByHomeBranchIdAndDeletedFalse(UUID homeBranchId);

    long countByCreatedAtBetweenAndDeletedFalse(java.time.Instant start, java.time.Instant end);

    long countByMembershipStartDateLessThanEqualAndMembershipExpiryDateGreaterThanEqualAndDeletedFalse(
            LocalDate startDate, LocalDate expiryDate);
}
