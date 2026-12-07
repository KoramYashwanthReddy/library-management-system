package com.yashwanth.librarymanagement.modules.integration.mapper;

import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiClientResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiKeyResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiUsageResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.WebhookResponse;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiClient;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiKey;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiUsageLog;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiWebhook;
import org.springframework.stereotype.Component;

@Component
public class IntegrationMapper {
    public ApiClientResponse toResponse(ApiClient client) {
        return new ApiClientResponse(client.getId(), client.getClientId(), client.getClientName(), client.getOrganization(),
                client.getEmail(), client.getContactPerson(), client.getStatus(), client.getDescription(),
                client.getCreatedAt(), client.getUpdatedAt());
    }

    public ApiKeyResponse toResponse(ApiKey key, String plainTextApiKey) {
        return new ApiKeyResponse(key.getId(), key.getApiClient().getId(), key.getApiClient().getClientId(), key.getKeyName(),
                key.getKeyPrefix(), key.getStatus(), key.getExpiresAt(), key.getLastUsedAt(), key.getCreatedAt(), plainTextApiKey);
    }

    public WebhookResponse toResponse(ApiWebhook webhook) {
        return new WebhookResponse(webhook.getId(), webhook.getApiClient().getId(), webhook.getEventType(),
                webhook.getCallbackUrl(), webhook.isEnabled(), webhook.getRetryCount(), webhook.getCreatedAt());
    }

    public ApiUsageResponse toResponse(ApiUsageLog usage) {
        return new ApiUsageResponse(usage.getId(), usage.getApiClient().getClientId(), usage.getEndpoint(),
                usage.getHttpMethod(), usage.getStatusCode(), usage.getResponseTime(), usage.getRequestSize(),
                usage.getResponseSize(), usage.getIpAddress(), usage.getTimestamp());
    }
}
