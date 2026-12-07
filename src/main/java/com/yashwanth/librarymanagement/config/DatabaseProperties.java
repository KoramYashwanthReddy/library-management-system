package com.yashwanth.librarymanagement.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "database")
public record DatabaseProperties(
        @NotBlank String host,
        @Min(1) int port,
        @NotBlank String name,
        @NotBlank String username,
        String password,
        @NotBlank String driverClassName,
        @Valid @NotNull Hikari hikari) {
    public record Hikari(
            @Min(1) int maximumPoolSize,
            @Min(0) int minimumIdle,
            @NotNull Duration connectionTimeout,
            @NotNull Duration idleTimeout,
            @NotNull Duration maxLifetime,
            @NotNull Duration leakDetectionThreshold,
            @NotBlank String validationQuery,
            @Min(1) int initializationFailTimeout) {}
}
