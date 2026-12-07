package com.yashwanth.librarymanagement.modules.auth.dto.response;

import java.time.Instant;
import java.util.List;

public record LoginResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        Instant expiresAt,
        UserResponse user,
        List<String> roles,
        List<String> permissions) {}
