package com.yashwanth.librarymanagement.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.nio.file.Path;
import java.util.Set;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "storage")
public record StorageProperties(
        @NotBlank String provider,
        @NotNull DataSize maximumUploadSize,
        @NotEmpty Set<String> allowedExtensions,
        @Valid @NotNull Local local,
        @Valid @NotNull Minio minio,
        @Valid @NotNull AwsS3 awsS3,
        @Valid @NotNull AzureBlob azureBlob,
        @Valid @NotNull GoogleCloud googleCloud) {
    public record Local(@NotNull Path root) {}

    public record Minio(@NotBlank String endpoint, @NotBlank String bucket, String accessKey, String secretKey, boolean secure) {}

    public record AwsS3(@NotBlank String region, @NotBlank String bucket, String accessKey, String secretKey) {}

    public record AzureBlob(@NotBlank String container, String connectionString) {}

    public record GoogleCloud(@NotBlank String bucket, String credentialsPath, @Min(1) int signedUrlMinutes) {}
}
