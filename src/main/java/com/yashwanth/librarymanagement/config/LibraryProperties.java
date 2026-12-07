package com.yashwanth.librarymanagement.config;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.ZoneId;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "library")
public record LibraryProperties(
        @NotBlank String name,
        @NotBlank String version,
        @NotNull ZoneId timezone,
        @NotBlank String currency,
        @NotBlank String language,
        @NotBlank String barcodePrefix,
        @NotBlank String inventoryPrefix,
        @Min(1) int reservationExpiryDays,
        @NotNull DataSize maximumUploadSize,
        @Min(0) int fineGraceDays,
        @NotNull BigDecimal finePerDay,
        @Min(1) int defaultLoanDays,
        @Min(1) int defaultRenewDays,
        @Min(0) int defaultRenewLimit) {}
