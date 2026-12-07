package com.yashwanth.librarymanagement.modules.integration.webhook;

public interface WebhookSigner {
    String sign(String secret, String payload);
}
