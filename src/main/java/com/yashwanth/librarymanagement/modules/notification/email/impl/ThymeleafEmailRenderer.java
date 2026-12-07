package com.yashwanth.librarymanagement.modules.notification.email.impl;

import com.yashwanth.librarymanagement.modules.notification.email.EmailRenderer;
import com.yashwanth.librarymanagement.modules.notification.email.TemplateResolver;
import java.time.Year;
import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Component
@RequiredArgsConstructor
public class ThymeleafEmailRenderer implements EmailRenderer {
    private final TemplateEngine templateEngine;
    private final TemplateResolver templateResolver;

    @Override
    public String render(String template, Map<String, Object> variables) {
        Context context = new Context();
        Map<String, Object> model = new HashMap<>();
        if (variables != null) {
            model.putAll(variables);
        }
        model.putIfAbsent("applicationName", "Enterprise Library Management System");
        model.putIfAbsent("supportEmail", "support@example.com");
        model.putIfAbsent("currentYear", Year.now().getValue());
        model.putIfAbsent("websiteUrl", "https://library.example.com");
        model.putIfAbsent("privacyUrl", "https://library.example.com/privacy");
        model.putIfAbsent("termsUrl", "https://library.example.com/terms");
        context.setVariables(model);
        return templateEngine.process(templateResolver.resolve(template), context);
    }
}
