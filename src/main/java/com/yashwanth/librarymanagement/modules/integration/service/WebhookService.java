package com.yashwanth.librarymanagement.modules.integration.service;

import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateWebhookRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.request.TestWebhookRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.response.WebhookDeliveryResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.WebhookResponse;
import java.util.List;
import java.util.UUID;

public interface WebhookService {
    List<WebhookResponse> list();
    WebhookResponse create(CreateWebhookRequest request, String actor);
    WebhookResponse update(UUID id, CreateWebhookRequest request, String actor);
    void delete(UUID id, String actor);
    WebhookDeliveryResponse test(TestWebhookRequest request, String actor);
}
