package com.yashwanth.librarymanagement.modules.auth.dto.response;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthRole;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String username,
        String fullName,
        String email,
        String phone,
        String gender,
        String profilePictureUrl,
        AuthRole role,
        UserStatus status,
        boolean enabled,
        Instant lastLogin,
        List<String> permissions) {}
