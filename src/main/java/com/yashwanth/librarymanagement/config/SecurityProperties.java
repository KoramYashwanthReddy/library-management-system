package com.yashwanth.librarymanagement.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "enterprise-security")
public record SecurityProperties(
        @NotNull Duration sessionTimeout,
        boolean rememberMeEnabled,
        @NotBlank String encryptionKeyPlaceholder,
        @Valid @NotNull PasswordPolicy passwordPolicy,
        @Valid @NotNull Cors cors,
        @Valid @NotNull RateLimit rateLimit) {
    public record PasswordPolicy(
            @Min(8) int minLength,
            boolean requireUppercase,
            boolean requireLowercase,
            boolean requireNumber,
            boolean requireSpecialCharacter,
            @NotBlank String weakPasswordPattern) {}

    public record Cors(@NotEmpty List<String> allowedOrigins, @NotEmpty List<String> allowedMethods, @NotEmpty List<String> allowedHeaders) {}

    public record RateLimit(boolean enabled, @Min(1) int capacity, @NotNull Duration refillPeriod) {}
}
