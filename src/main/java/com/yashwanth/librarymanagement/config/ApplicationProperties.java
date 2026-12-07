package com.yashwanth.librarymanagement.config;

import java.time.ZoneId;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "library")
public record ApplicationProperties(
        String name,
        String version,
        String description,
        ZoneId timezone,
        OpenApi openApi,
        Async async,
        Files files) {

    public record OpenApi(String contactName, String contactEmail, String licenseName, String licenseUrl) {}

    public record Async(int corePoolSize, int maxPoolSize, int queueCapacity, String threadNamePrefix) {}

    public record Files(long maxUploadBytes, String storageLocation) {}
}
