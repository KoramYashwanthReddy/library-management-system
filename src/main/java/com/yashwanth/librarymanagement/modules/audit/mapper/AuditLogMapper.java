package com.yashwanth.librarymanagement.modules.audit.mapper;

import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditLogResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditSummaryResponse;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditLog;
import org.springframework.stereotype.Component;

@Component
public class AuditLogMapper {
    public AuditLogResponse toResponse(AuditLog auditLog) {
        return new AuditLogResponse(auditLog.getId(), auditLog.getAuditNumber(), auditLog.getEventType(), auditLog.getAction(),
                auditLog.getModuleName(), auditLog.getEntityName(), auditLog.getEntityId(), auditLog.getOldValue(),
                auditLog.getNewValue(), auditLog.getPerformedBy(), auditLog.getUserId(), auditLog.getUsername(), auditLog.getRole(),
                auditLog.getIpAddress(), auditLog.getUserAgent(), auditLog.getSessionId(), auditLog.getRequestUri(),
                auditLog.getHttpMethod(), auditLog.getResponseStatus(), auditLog.getExecutionTimeMs(), auditLog.getCorrelationId(),
                auditLog.getTraceId(), auditLog.getSeverity(), auditLog.getRemarks(), auditLog.getCreatedAt());
    }

    public AuditSummaryResponse toSummary(AuditLog auditLog) {
        return new AuditSummaryResponse(auditLog.getId(), auditLog.getAuditNumber(), auditLog.getEventType(), auditLog.getAction(),
                auditLog.getModuleName(), auditLog.getEntityName(), auditLog.getEntityId(), auditLog.getUsername(), auditLog.getRole(),
                auditLog.getSeverity(), auditLog.getCreatedAt());
    }
}
