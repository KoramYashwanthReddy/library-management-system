package com.yashwanth.librarymanagement.modules.integration.dto.response;

import java.time.Instant;
import java.util.UUID;

public record ApiUsageResponse(UUID id, String clientId, String endpoint, String httpMethod, int statusCode,
        long responseTime, long requestSize, long responseSize, String ipAddress, Instant timestamp) {
}
