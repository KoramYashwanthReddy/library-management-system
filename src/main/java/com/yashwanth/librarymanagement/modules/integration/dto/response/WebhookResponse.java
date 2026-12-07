package com.yashwanth.librarymanagement.modules.integration.dto.response;

import com.yashwanth.librarymanagement.modules.integration.entity.WebhookEvent;
import java.time.Instant;
import java.util.UUID;

public record WebhookResponse(UUID id, UUID apiClientId, WebhookEvent eventType, String callbackUrl, boolean enabled,
        int retryCount, Instant createdAt) {
}
