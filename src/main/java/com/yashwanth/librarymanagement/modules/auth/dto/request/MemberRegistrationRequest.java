package com.yashwanth.librarymanagement.modules.auth.dto.request;

import com.yashwanth.librarymanagement.common.enums.Gender;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

public record MemberRegistrationRequest(
        @NotBlank @Size(max = 256) String registrationToken,
        @NotBlank @Size(max = 160) String fullName,
        @NotBlank @Size(max = 80) String rollNumber,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 30) String phone,
        @NotBlank @Size(max = 120) String department,
        @NotBlank @Size(max = 120) String course,
        @NotBlank @Size(max = 20) String year,
        @NotBlank @Size(max = 20) String semester,
        @NotNull Gender gender,
        @NotNull @Past LocalDate dateOfBirth,
        @NotBlank @Size(max = 128) String password,
        @NotBlank @Size(max = 128) String confirmPassword,
        UUID homeBranchId) {}
