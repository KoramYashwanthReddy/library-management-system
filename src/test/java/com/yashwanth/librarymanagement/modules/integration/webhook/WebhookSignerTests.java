package com.yashwanth.librarymanagement.modules.integration.webhook;

import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class WebhookSignerTests {
    @Test
    void hmacSignatureUsesSha256Prefix() {
        String signature = new HmacWebhookSigner().sign("secret", "{\"event\":\"BOOK_ISSUED\"}");

        assertTrue(signature.startsWith("sha256="));
    }
}
