package com.yashwanth.librarymanagement.modules.auth.dto.response;

import java.time.Instant;

public record RegistrationOtpVerificationResponse(String registrationToken, Instant expiresAt) {}
