package com.yashwanth.librarymanagement.modules.member.dto.response;

import com.yashwanth.librarymanagement.common.enums.Gender;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record MemberResponse(
        UUID id,
        String membershipNumber,
        String memberCode,
        UUID userId,
        MemberType memberType,
        String firstName,
        String middleName,
        String lastName,
        String fullName,
        Gender gender,
        LocalDate dateOfBirth,
        String email,
        String phoneNumber,
        String alternatePhone,
        String address,
        String city,
        String state,
        String country,
        String postalCode,
        String department,
        String course,
        String yearSemester,
        String employeeId,
        String admissionNumber,
        LocalDate membershipStartDate,
        LocalDate membershipExpiryDate,
        int maximumBorrowLimit,
        int currentBorrowCount,
        BigDecimal outstandingFineAmount,
        MembershipStatus status,
        String photoUrl,
        String remarks,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
