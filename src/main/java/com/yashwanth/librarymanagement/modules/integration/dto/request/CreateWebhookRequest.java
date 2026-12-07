package com.yashwanth.librarymanagement.modules.integration.dto.request;

import com.yashwanth.librarymanagement.modules.integration.entity.WebhookEvent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateWebhookRequest(@NotNull UUID apiClientId, @NotNull WebhookEvent eventType,
        @NotBlank String callbackUrl, boolean enabled, @Min(0) int retryCount) {
}
