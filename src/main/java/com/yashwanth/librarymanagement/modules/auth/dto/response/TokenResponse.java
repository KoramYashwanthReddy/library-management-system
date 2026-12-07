package com.yashwanth.librarymanagement.modules.auth.dto.response;

import java.time.Instant;

public record TokenResponse(String accessToken, String refreshToken, String tokenType, Instant expiresAt) {}
