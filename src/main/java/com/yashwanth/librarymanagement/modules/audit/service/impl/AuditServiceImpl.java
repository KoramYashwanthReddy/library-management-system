package com.yashwanth.librarymanagement.modules.audit.service.impl;

import com.yashwanth.librarymanagement.modules.audit.dto.request.AuditSearchRequest;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditExportResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditLogResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditStatisticsResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.PagedAuditResponse;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditLog;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.audit.exception.AuditExportException;
import com.yashwanth.librarymanagement.modules.audit.exception.AuditLogNotFoundException;
import com.yashwanth.librarymanagement.modules.audit.mapper.AuditLogMapper;
import com.yashwanth.librarymanagement.modules.audit.repository.AuditLogRepository;
import com.yashwanth.librarymanagement.modules.audit.service.AuditService;
import com.yashwanth.librarymanagement.modules.audit.specification.AuditLogSpecifications;
import com.yashwanth.librarymanagement.modules.audit.util.AuditNumberGenerator;
import com.yashwanth.librarymanagement.modules.audit.util.AuditSanitizer;
import com.yashwanth.librarymanagement.modules.audit.validator.AuditSearchValidator;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditServiceImpl implements AuditService {
    private static final int MAX_EXPORT_ROWS = 10_000;

    private final AuditLogRepository repository;
    private final AuditLogMapper mapper;
    private final AuditSearchValidator validator;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(AuditEvent event) {
        String auditNumber = uniqueAuditNumber();
        AuditLog auditLog = AuditLog.builder()
                .auditNumber(auditNumber)
                .eventType(event.eventType())
                .action(defaultString(event.action(), event.eventType().name()))
                .moduleName(defaultString(event.moduleName(), "SYSTEM"))
                .entityName(event.entityName())
                .entityId(event.entityId())
                .oldValue(AuditSanitizer.sanitize(event.oldValue()))
                .newValue(AuditSanitizer.sanitize(event.newValue()))
                .performedBy(event.performedBy())
                .userId(event.userId())
                .username(event.username())
                .role(event.role())
                .ipAddress(event.ipAddress())
                .userAgent(event.userAgent())
                .sessionId(event.sessionId())
                .requestUri(event.requestUri())
                .httpMethod(event.httpMethod())
                .responseStatus(event.responseStatus())
                .executionTimeMs(event.executionTimeMs())
                .correlationId(event.correlationId())
                .traceId(event.traceId())
                .severity(event.severity() == null ? AuditSeverity.INFO : event.severity())
                .remarks(AuditSanitizer.sanitize(event.remarks()))
                .build();
        repository.save(auditLog);
        log.info("Audit Generation: number={} event={} module={} user={}", auditNumber, event.eventType(),
                auditLog.getModuleName(), auditLog.getUsername());
    }

    @Override
    @Transactional(readOnly = true)
    public PagedAuditResponse search(AuditSearchRequest request, Pageable pageable) {
        validator.validate(request);
        var page = repository.findAll(AuditLogSpecifications.search(request), pageable);
        return new PagedAuditResponse(page.getContent().stream().map(mapper::toSummary).toList(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public AuditLogResponse get(UUID id) {
        return mapper.toResponse(repository.findById(id).orElseThrow(() -> new AuditLogNotFoundException(id)));
    }

    @Override
    public PagedAuditResponse byModule(String module, Pageable pageable) {
        return search(new AuditSearchRequest(null, null, module, null, null, null, null, null, null, null, null, null, null, null), pageable);
    }

    @Override
    public PagedAuditResponse byUser(UUID userId, Pageable pageable) {
        return search(new AuditSearchRequest(null, null, null, null, null, userId, null, null, null, null, null, null, null, null), pageable);
    }

    @Override
    public PagedAuditResponse security(Pageable pageable) {
        return search(new AuditSearchRequest(null, null, null, AuditEventType.SECURITY_EVENT, null, null, null, null, null, null, null, null,
                null, null), pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public AuditStatisticsResponse statistics() {
        return new AuditStatisticsResponse(repository.count(), repository.countByEventType(AuditEventType.SECURITY_EVENT),
                repository.countByEventType(AuditEventType.FAILED_LOGIN), repository.countByEventType(AuditEventType.LOGIN),
                repository.countByEventType(AuditEventType.CONFIGURATION_CHANGED),
                repository.countByEventType(AuditEventType.BOOK_ISSUED) + repository.countByEventType(AuditEventType.BOOK_RETURNED)
                        + repository.countByEventType(AuditEventType.BOOK_RENEWED),
                repository.countByEventType(AuditEventType.PAYMENT_RECEIVED),
                repository.topUsers(PageRequest.of(0, 10)).stream().map(row -> new AuditStatisticsResponse.Metric(String.valueOf(row[0]),
                        ((Number) row[1]).longValue())).toList(),
                repository.moduleCounts(PageRequest.of(0, 10)).stream().map(row -> new AuditStatisticsResponse.Metric(String.valueOf(row[0]),
                        ((Number) row[1]).longValue())).toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AuditExportResponse export(AuditSearchRequest request) {
        validator.validateExport(request);
        try {
            List<AuditLog> rows = repository.findAll(AuditLogSpecifications.search(request), PageRequest.of(0, MAX_EXPORT_ROWS,
                    org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"))).getContent();
            StringBuilder csv = new StringBuilder("auditNumber,eventType,action,moduleName,entityName,entityId,username,role,severity,createdAt\n");
            rows.forEach(row -> csv.append(escape(row.getAuditNumber())).append(',')
                    .append(row.getEventType()).append(',')
                    .append(escape(row.getAction())).append(',')
                    .append(escape(row.getModuleName())).append(',')
                    .append(escape(row.getEntityName())).append(',')
                    .append(escape(row.getEntityId())).append(',')
                    .append(escape(row.getUsername())).append(',')
                    .append(escape(row.getRole())).append(',')
                    .append(row.getSeverity()).append(',')
                    .append(row.getCreatedAt()).append('\n'));
            log.info("Audit Export: rows={}", rows.size());
            return new AuditExportResponse("audit-export-" + Instant.now().toEpochMilli() + ".csv", "text/csv",
                    Base64.getEncoder().encodeToString(csv.toString().getBytes(StandardCharsets.UTF_8)), rows.size(), Instant.now());
        } catch (RuntimeException ex) {
            log.error("Failed Audit Processing: export failed", ex);
            throw new AuditExportException("Unable to export audit logs");
        }
    }

    private String uniqueAuditNumber() {
        String auditNumber;
        do {
            auditNumber = AuditNumberGenerator.auditNumber();
        } while (repository.existsByAuditNumberIgnoreCase(auditNumber));
        return auditNumber;
    }

    private String defaultString(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }

    private String escape(String value) {
        if (value == null) {
            return "";
        }
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
