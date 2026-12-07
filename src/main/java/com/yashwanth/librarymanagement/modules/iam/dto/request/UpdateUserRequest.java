package com.yashwanth.librarymanagement.modules.iam.dto.request;

import com.yashwanth.librarymanagement.common.enums.Gender;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateUserRequest(
        @NotBlank @Size(max = 50) String employeeMemberId,
        @NotBlank @Size(max = 160) String fullName,
        @NotBlank @Email @Size(max = 254) String email,
        @Size(max = 30) String phone,
        Gender gender,
        @Size(max = 500) String profilePictureUrl) {}
