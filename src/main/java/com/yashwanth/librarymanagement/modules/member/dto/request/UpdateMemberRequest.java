package com.yashwanth.librarymanagement.modules.member.dto.request;

import com.yashwanth.librarymanagement.common.enums.Gender;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record UpdateMemberRequest(
        UUID userId,
        @NotNull MemberType memberType,
        @NotBlank @Size(max = 100) String firstName,
        @Size(max = 100) String middleName,
        @NotBlank @Size(max = 100) String lastName,
        Gender gender,
        @Past LocalDate dateOfBirth,
        @NotBlank @Email @Size(max = 254) String email,
        @Pattern(regexp = "^[0-9+()\\-\\s]{7,30}$") String phoneNumber,
        @Pattern(regexp = "^[0-9+()\\-\\s]{7,30}$") String alternatePhone,
        @Size(max = 255) String address,
        @Size(max = 120) String city,
        @Size(max = 120) String state,
        @Size(max = 120) String country,
        @Size(max = 30) String postalCode,
        @Size(max = 120) String department,
        @Size(max = 120) String course,
        @Size(max = 40) String yearSemester,
        @Size(max = 80) String employeeId,
        @Size(max = 80) String admissionNumber,
        @NotNull LocalDate membershipStartDate,
        @NotNull LocalDate membershipExpiryDate,
        @Min(0) int maximumBorrowLimit,
        @Min(0) int currentBorrowCount,
        @DecimalMin("0.00") BigDecimal outstandingFineAmount,
        @NotNull MembershipStatus status,
        @Size(max = 500) String photoUrl,
        @Size(max = 1500) String remarks) {}
