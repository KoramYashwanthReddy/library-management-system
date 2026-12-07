package com.yashwanth.librarymanagement.modules.notification.template;

import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class TemplateRenderer {
    public String render(String template, Map<String, String> variables) {
        String rendered = template;
        if (variables == null || variables.isEmpty()) {
            return rendered;
        }
        for (Map.Entry<String, String> entry : variables.entrySet()) {
            rendered = rendered.replace("{{" + entry.getKey() + "}}", entry.getValue() == null ? "" : entry.getValue());
        }
        return rendered;
    }
}
