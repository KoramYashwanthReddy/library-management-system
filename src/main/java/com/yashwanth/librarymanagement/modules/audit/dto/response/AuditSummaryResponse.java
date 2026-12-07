package com.yashwanth.librarymanagement.modules.audit.dto.response;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import java.time.Instant;
import java.util.UUID;

public record AuditSummaryResponse(
        UUID id,
        String auditNumber,
        AuditEventType eventType,
        String action,
        String moduleName,
        String entityName,
        String entityId,
        String username,
        String role,
        AuditSeverity severity,
        Instant createdAt) {
}
