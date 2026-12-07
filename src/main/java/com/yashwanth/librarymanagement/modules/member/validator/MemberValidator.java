package com.yashwanth.librarymanagement.modules.member.validator;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import com.yashwanth.librarymanagement.modules.member.exception.DuplicateMemberException;
import com.yashwanth.librarymanagement.modules.member.exception.InvalidMembershipException;
import com.yashwanth.librarymanagement.modules.member.exception.MemberDeletionException;
import com.yashwanth.librarymanagement.modules.member.exception.MembershipBlockedException;
import com.yashwanth.librarymanagement.modules.member.exception.MembershipExpiredException;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MemberValidator {
    private final MemberRepository repository;

    public void validateUniqueGeneratedCodes(String membershipNumber, String memberCode) {
        if (repository.existsByMembershipNumberIgnoreCase(membershipNumber)) {
            throw new DuplicateMemberException("Membership number already exists");
        }
        if (repository.existsByMemberCodeIgnoreCase(memberCode)) {
            throw new DuplicateMemberException("Member code already exists");
        }
    }

    public void validateUniqueEmailForCreate(String email) {
        if (repository.existsByEmailIgnoreCaseAndDeletedFalse(email)) {
            throw new DuplicateMemberException("Member email already exists");
        }
    }

    public void validateUniqueEmailForUpdate(UUID id, String email) {
        repository.findAll().stream()
                .filter(member -> !member.isDeleted())
                .filter(member -> !member.getId().equals(id))
                .filter(member -> member.getEmail().equalsIgnoreCase(email))
                .findAny()
                .ifPresent(member -> {
                    throw new DuplicateMemberException("Member email already exists");
                });
    }

    public void validateMembershipDates(LocalDate startDate, LocalDate expiryDate) {
        if (startDate == null || expiryDate == null) {
            throw new InvalidMembershipException("Membership start and expiry dates are required");
        }
        if (expiryDate.isBefore(startDate)) {
            throw new InvalidMembershipException("Membership expiry date cannot be before start date");
        }
    }

    public void validateDeletionAllowed(Member member) {
        if (member.getCurrentBorrowCount() > 0) {
            throw new MemberDeletionException("Member cannot be deleted with active borrow records");
        }
        if (member.getOutstandingFineAmount() != null
                && member.getOutstandingFineAmount().compareTo(BigDecimal.ZERO) > 0) {
            throw new MemberDeletionException("Member cannot be deleted with outstanding fines");
        }
    }

    public void validateBorrowingEligibility(Member member) {
        if (member.getStatus() == MembershipStatus.EXPIRED || member.getMembershipExpiryDate().isBefore(LocalDate.now())) {
            throw new MembershipExpiredException();
        }
        if (member.getStatus() == MembershipStatus.BLOCKED || member.getStatus() == MembershipStatus.SUSPENDED) {
            throw new MembershipBlockedException();
        }
    }
}
