package com.yashwanth.librarymanagement.modules.iam.dto.request;

import com.yashwanth.librarymanagement.common.enums.Gender;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Set;
import java.util.UUID;

public record CreateUserRequest(
        @NotBlank @Size(max = 50) String employeeMemberId,
        @NotBlank @Size(min = 3, max = 80) String username,
        @NotBlank @Size(max = 160) String fullName,
        @NotBlank @Email @Size(max = 254) String email,
        @Size(max = 30) String phone,
        Gender gender,
        @Size(max = 500) String profilePictureUrl,
        @NotBlank @Size(max = 128) String password,
        @NotNull Set<UUID> roleIds,
        Set<UUID> branchIds) {}
