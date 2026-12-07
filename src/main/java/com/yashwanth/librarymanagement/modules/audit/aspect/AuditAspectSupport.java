package com.yashwanth.librarymanagement.modules.audit.aspect;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class AuditAspectSupport {
    private static final Map<String, AuditEventType> ACTION_EVENT_MAP = Map.ofEntries(
            Map.entry("create", AuditEventType.SYSTEM_EVENT),
            Map.entry("update", AuditEventType.SYSTEM_EVENT),
            Map.entry("delete", AuditEventType.SYSTEM_EVENT),
            Map.entry("issue", AuditEventType.BOOK_ISSUED),
            Map.entry("return", AuditEventType.BOOK_RETURNED),
            Map.entry("renew", AuditEventType.BOOK_RENEWED));

    public AuditEventType inferEventType(String methodName) {
        String lower = methodName == null ? "" : methodName.toLowerCase();
        return ACTION_EVENT_MAP.entrySet().stream()
                .filter(entry -> lower.contains(entry.getKey()))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse(AuditEventType.SYSTEM_EVENT);
    }
}
