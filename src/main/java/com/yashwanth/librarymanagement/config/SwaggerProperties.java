package com.yashwanth.librarymanagement.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "swagger")
public record SwaggerProperties(
        boolean enabled,
        @NotBlank String title,
        @NotBlank String description,
        @NotBlank String version,
        @Valid @NotNull Contact contact,
        @Valid @NotNull License license) {
    public record Contact(@NotBlank String name, @Email String email, @NotBlank String url) {}

    public record License(@NotBlank String name, @NotBlank String url) {}
}
