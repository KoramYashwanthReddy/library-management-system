package com.yashwanth.librarymanagement.modules.integration.validator;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.yashwanth.librarymanagement.modules.integration.exception.IntegrationException;
import org.junit.jupiter.api.Test;

class IntegrationValidatorTests {
    @Test
    void httpsWebhookUrlIsAcceptedWhenRequired() {
        IntegrationValidator validator = new IntegrationValidator(true);

        assertDoesNotThrow(() -> validator.validateCallbackUrl("https://example.com/webhooks/library"));
    }

    @Test
    void httpWebhookUrlIsRejectedWhenHttpsRequired() {
        IntegrationValidator validator = new IntegrationValidator(true);

        assertThrows(IntegrationException.class, () -> validator.validateCallbackUrl("http://example.com/webhooks/library"));
    }
}
