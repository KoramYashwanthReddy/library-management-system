package com.yashwanth.librarymanagement.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.ZoneId;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        @NotBlank String name,
        @NotBlank String version,
        @NotBlank String environment,
        @NotNull ZoneId timezone,
        @NotBlank String apiVersion,
        @NotBlank String baseUrl,
        @NotBlank String supportEmail) {}
