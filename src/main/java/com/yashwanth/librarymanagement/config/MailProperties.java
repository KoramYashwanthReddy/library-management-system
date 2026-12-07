package com.yashwanth.librarymanagement.config;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "mail")
public record MailProperties(
        @NotBlank String host,
        @Min(1) int port,
        String username,
        String password,
        @NotBlank String protocol,
        boolean authentication,
        boolean tls,
        boolean ssl,
        @NotNull Duration connectionTimeout,
        @NotNull Duration readTimeout,
        @NotNull Duration writeTimeout,
        @Email String defaultSender,
        @NotBlank String defaultSenderName) {}
