package com.yashwanth.librarymanagement.modules.audit.dto.response;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import java.time.Instant;
import java.util.UUID;

public record AuditLogResponse(
        UUID id,
        String auditNumber,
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
        String remarks,
        Instant createdAt) {
}
