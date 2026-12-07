package com.yashwanth.librarymanagement.modules.administration.dto.response;

import java.time.Instant;
import java.util.Map;

public record SystemInfoResponse(
        String applicationName,
        String version,
        String javaVersion,
        String springBootVersion,
        String activeProfiles,
        String osName,
        long availableProcessors,
        long maxMemoryBytes,
        long totalMemoryBytes,
        long freeMemoryBytes,
        Instant generatedAt,
        Map<String, String> runtimeCapabilities) {
}
