package com.yashwanth.librarymanagement.modules.audit.dto.request;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import java.time.Instant;
import java.util.UUID;

public record AuditSearchRequest(
        String query,
        String auditNumber,
        String moduleName,
        AuditEventType eventType,
        AuditSeverity severity,
        UUID userId,
        String user,
        String role,
        String entityName,
        String entityId,
        Instant from,
        Instant to,
        String ipAddress,
        String correlationId) {
}
