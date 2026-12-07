package com.yashwanth.librarymanagement.modules.integration.dto.response;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiKeyStatus;
import java.time.Instant;
import java.util.UUID;

public record ApiKeyResponse(UUID id, UUID apiClientId, String clientId, String keyName, String keyPrefix,
        ApiKeyStatus status, Instant expiresAt, Instant lastUsedAt, Instant createdAt, String plainTextApiKey) {
}
