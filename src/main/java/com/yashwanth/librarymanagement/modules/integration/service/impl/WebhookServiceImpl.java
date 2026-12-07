package com.yashwanth.librarymanagement.modules.integration.service.impl;

import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateWebhookRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.request.TestWebhookRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.response.WebhookDeliveryResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.WebhookResponse;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiAuditLog;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiClient;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiWebhook;
import com.yashwanth.librarymanagement.modules.integration.exception.ApiClientNotFoundException;
import com.yashwanth.librarymanagement.modules.integration.mapper.IntegrationMapper;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiAuditLogRepository;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiClientRepository;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiWebhookRepository;
import com.yashwanth.librarymanagement.modules.integration.service.WebhookService;
import com.yashwanth.librarymanagement.modules.integration.validator.IntegrationValidator;
import com.yashwanth.librarymanagement.modules.integration.webhook.WebhookSigner;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class WebhookServiceImpl implements WebhookService {
    private final ApiWebhookRepository webhookRepository;
    private final ApiClientRepository clientRepository;
    private final ApiAuditLogRepository auditLogRepository;
    private final IntegrationMapper mapper;
    private final IntegrationValidator validator;
    private final WebhookSigner signer;
    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    @Transactional(readOnly = true)
    public List<WebhookResponse> list() {
        return webhookRepository.findAll().stream().map(mapper::toResponse).toList();
    }

    @Override
    public WebhookResponse create(CreateWebhookRequest request, String actor) {
        validator.validateCallbackUrl(request.callbackUrl());
        ApiClient client = clientRepository.findById(request.apiClientId())
                .orElseThrow(() -> new ApiClientNotFoundException("API client not found"));
        ApiWebhook webhook = webhookRepository.save(ApiWebhook.builder().apiClient(client).eventType(request.eventType())
                .callbackUrl(request.callbackUrl()).secret(secret()).enabled(request.enabled()).retryCount(request.retryCount()).build());
        audit("WEBHOOK_REGISTERED", actor, webhook.getId().toString(), request.eventType().name());
        return mapper.toResponse(webhook);
    }

    @Override
    public WebhookResponse update(UUID id, CreateWebhookRequest request, String actor) {
        validator.validateCallbackUrl(request.callbackUrl());
        ApiWebhook webhook = webhookRepository.findById(id).orElseThrow(() -> new ApiClientNotFoundException("Webhook not found"));
        webhook.setEventType(request.eventType());
        webhook.setCallbackUrl(request.callbackUrl());
        webhook.setEnabled(request.enabled());
        webhook.setRetryCount(request.retryCount());
        audit("WEBHOOK_UPDATED", actor, id.toString(), request.eventType().name());
        return mapper.toResponse(webhook);
    }

    @Override
    public void delete(UUID id, String actor) {
        ApiWebhook webhook = webhookRepository.findById(id).orElseThrow(() -> new ApiClientNotFoundException("Webhook not found"));
        webhook.setEnabled(false);
        audit("WEBHOOK_DISABLED", actor, id.toString(), webhook.getEventType().name());
    }

    @Override
    @Transactional(readOnly = true)
    public WebhookDeliveryResponse test(TestWebhookRequest request, String actor) {
        ApiWebhook webhook = webhookRepository.findById(request.webhookId())
                .orElseThrow(() -> new ApiClientNotFoundException("Webhook not found"));
        String payload = request.payload() == null ? "{}" : request.payload();
        String signature = signer.sign(webhook.getSecret(), payload);
        return new WebhookDeliveryResponse(webhook.getId(), webhook.isEnabled(), signature,
                Map.of("X-LMS-Event", request.eventType().name(), "X-LMS-Signature", signature));
    }

    private String secret() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private void audit(String action, String actor, String resourceId, String details) {
        auditLogRepository.save(ApiAuditLog.builder().action(action).performedBy(actor).resource("ApiWebhook")
                .resourceId(resourceId).details(details).build());
    }
}
