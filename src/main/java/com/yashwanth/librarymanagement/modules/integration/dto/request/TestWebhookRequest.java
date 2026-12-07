package com.yashwanth.librarymanagement.modules.integration.dto.request;

import com.yashwanth.librarymanagement.modules.integration.entity.WebhookEvent;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record TestWebhookRequest(@NotNull UUID webhookId, @NotNull WebhookEvent eventType, String payload) {
}
