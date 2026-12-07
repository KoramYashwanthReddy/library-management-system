package com.yashwanth.librarymanagement.modules.notification.email.impl;

import com.yashwanth.librarymanagement.modules.notification.email.EmailRenderer;
import com.yashwanth.librarymanagement.modules.notification.email.EmailTemplateService;
import com.yashwanth.librarymanagement.modules.notification.email.RenderedEmail;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DefaultEmailTemplateService implements EmailTemplateService {
    private final EmailRenderer renderer;

    @Override
    public RenderedEmail render(String subject, String template, Map<String, Object> variables) {
        return new RenderedEmail(subject, renderer.render(template, variables));
    }
}
