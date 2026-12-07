package com.yashwanth.librarymanagement.modules.integration.dto.response;

import java.util.Map;
import java.util.UUID;

public record WebhookDeliveryResponse(UUID webhookId, boolean accepted, String signature, Map<String, String> headers) {
}
