package com.yashwanth.librarymanagement.modules.iam.dto.response;

import com.yashwanth.librarymanagement.common.enums.Gender;
import com.yashwanth.librarymanagement.common.enums.UserStatus;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String employeeMemberId,
        String username,
        String fullName,
        String email,
        String phone,
        String department,
        String course,
        String academicYear,
        String semester,
        Gender gender,
        String profilePictureUrl,
        UserStatus status,
        boolean enabled,
        boolean accountNonLocked,
        boolean passwordChangeRequired,
        boolean profileCompletionRequired,
        boolean emailVerified,
        Set<UUID> branchIds,
        Set<RoleResponse> roles,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
