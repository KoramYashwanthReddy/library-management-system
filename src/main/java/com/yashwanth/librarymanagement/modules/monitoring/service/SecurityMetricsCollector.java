package com.yashwanth.librarymanagement.modules.monitoring.service;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.repository.AuditLogRepository;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SecurityMetricsCollector {
    private final AuditLogRepository auditLogRepository;

    public Map<String, Object> collect() {
        return Map.of("successfulLogins", auditLogRepository.countByEventType(AuditEventType.LOGIN),
                "failedLogins", auditLogRepository.countByEventType(AuditEventType.FAILED_LOGIN),
                "securityEvents", auditLogRepository.countByEventType(AuditEventType.SECURITY_EVENT));
    }
}
