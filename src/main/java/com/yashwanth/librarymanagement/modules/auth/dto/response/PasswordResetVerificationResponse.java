package com.yashwanth.librarymanagement.modules.auth.dto.response;

import java.time.Instant;

public record PasswordResetVerificationResponse(String resetToken, Instant expiresAt) {}
