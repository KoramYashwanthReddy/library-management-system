package com.yashwanth.librarymanagement.modules.audit.util;

import java.util.regex.Pattern;
import lombok.experimental.UtilityClass;

@UtilityClass
public class AuditSanitizer {
    private static final int MAX_LENGTH = 4_000;
    private static final Pattern SENSITIVE_FIELD = Pattern.compile(
            "(?i)(password|token|jwt|secret|authorization|credential|apiKey|privateKey)\\s*[:=]\\s*\"?[^,}\\]]+\"?");

    public static String sanitize(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String sanitized = SENSITIVE_FIELD.matcher(value).replaceAll("$1:\"********\"");
        return sanitized.length() > MAX_LENGTH ? sanitized.substring(0, MAX_LENGTH) : sanitized;
    }
}
