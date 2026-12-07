package com.yashwanth.librarymanagement.modules.audit.event;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import java.util.UUID;
import lombok.Builder;

@Builder
public record AuditEvent(
        AuditEventType eventType,
        String action,
        String moduleName,
        String entityName,
        String entityId,
        String oldValue,
        String newValue,
        String performedBy,
        UUID userId,
        String username,
        String role,
        String ipAddress,
        String userAgent,
        String sessionId,
        String requestUri,
        String httpMethod,
        Integer responseStatus,
        Long executionTimeMs,
        String correlationId,
        String traceId,
        AuditSeverity severity,
        String remarks) {
}
