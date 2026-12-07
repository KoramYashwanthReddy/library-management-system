package com.yashwanth.librarymanagement.modules.notification.email;

import java.util.Map;

public interface EmailRenderer {
    String render(String template, Map<String, Object> variables);
}
