package com.yashwanth.librarymanagement.modules.notification.email;

import java.util.Map;

public interface EmailTemplateService {
    RenderedEmail render(String subject, String template, Map<String, Object> variables);
}
