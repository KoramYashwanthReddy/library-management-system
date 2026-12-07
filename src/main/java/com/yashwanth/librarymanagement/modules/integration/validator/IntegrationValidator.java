package com.yashwanth.librarymanagement.modules.integration.validator;

import com.yashwanth.librarymanagement.modules.integration.exception.IntegrationException;
import java.net.URI;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class IntegrationValidator {
    private final boolean httpsRequired;

    public IntegrationValidator(@Value("${library.integration.webhooks.https-required:true}") boolean httpsRequired) {
        this.httpsRequired = httpsRequired;
    }

    public void validateCallbackUrl(String callbackUrl) {
        try {
            URI uri = URI.create(callbackUrl);
            if (uri.getScheme() == null || uri.getHost() == null) {
                throw new IntegrationException("Callback URL must be absolute");
            }
            if (httpsRequired && !"https".equalsIgnoreCase(uri.getScheme())) {
                throw new IntegrationException("Webhook callback URL must use HTTPS");
            }
        } catch (IllegalArgumentException ex) {
            throw new IntegrationException("Invalid webhook callback URL");
        }
    }
}
