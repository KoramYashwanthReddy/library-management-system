package com.yashwanth.librarymanagement.modules.auth.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "library.auth")
public record AuthenticationProperties(
        Jwt jwt,
        Password password,
        Login login,
        PasswordReset passwordReset,
        Cors cors) {

    public record Jwt(String issuer, String secret, Duration accessTokenTtl, Duration refreshTokenTtl) {}

    public record Password(int bcryptStrength, int minLength, boolean requireUppercase, boolean requireLowercase,
            boolean requireNumber, boolean requireSpecialCharacter, String weakPasswordPattern) {}

    public record Login(int maxFailedAttempts, Duration lockDuration) {}

    public record PasswordReset(Duration tokenTtl) {}

    public record Cors(String allowedOrigins, String allowedMethods, String allowedHeaders) {}
}
