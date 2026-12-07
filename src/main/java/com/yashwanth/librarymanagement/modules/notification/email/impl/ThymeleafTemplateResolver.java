package com.yashwanth.librarymanagement.modules.notification.email.impl;

import com.yashwanth.librarymanagement.modules.notification.email.TemplateResolver;
import org.springframework.stereotype.Component;

@Component
public class ThymeleafTemplateResolver implements TemplateResolver {
    private static final String ROOT = "emails/";

    @Override
    public String resolve(String template) {
        String normalized = template == null ? "" : template.trim();
        if (normalized.isBlank()) {
            throw new IllegalArgumentException("Email template is required");
        }
        return normalized.startsWith(ROOT) ? normalized : ROOT + normalized;
    }
}
