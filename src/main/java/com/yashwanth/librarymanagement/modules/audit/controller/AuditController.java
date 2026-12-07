package com.yashwanth.librarymanagement.modules.audit.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.audit.dto.request.AuditSearchRequest;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditExportResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditLogResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditStatisticsResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.PagedAuditResponse;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.service.AuditService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@Tag(name = "Audit", description = "Audit logs, activity tracking and compliance")
@SecurityRequirement(name = "bearer-jwt")
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/audit")
public class AuditController {
    private static final String ALL_AUDIT_ROLES = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','AUDITOR')";
    private static final String SUPER_ADMIN = "hasRole('SUPER_ADMIN')";

    private final AuditService auditService;
    private final ResponseBuilder responseBuilder;

    @GetMapping
    @PreAuthorize(ALL_AUDIT_ROLES)
    @Operation(summary = "Search audit logs")
    public ApiResponse<PagedAuditResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) String auditNumber,
            @RequestParam(required = false) String moduleName,
            @RequestParam(required = false) AuditEventType eventType,
            @RequestParam(required = false) AuditSeverity severity,
            @RequestParam(required = false) UUID userId,
            @RequestParam(required = false) String user,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String entityName,
            @RequestParam(required = false) String entityId,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(required = false) String ipAddress,
            @RequestParam(required = false) String correlationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        AuditSearchRequest request = new AuditSearchRequest(query, auditNumber, moduleName, eventType, severity, userId, user,
                role, entityName, entityId, from, to, ipAddress, correlationId);
        return responseBuilder.success(auditService.search(request, PageRequest.of(page, size, direction, sortBy)),
                servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize(ALL_AUDIT_ROLES)
    @Operation(summary = "View audit log")
    public ApiResponse<AuditLogResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(auditService.get(id), servletRequest.getRequestURI());
    }

    @GetMapping("/module/{module}")
    @PreAuthorize(ALL_AUDIT_ROLES)
    @Operation(summary = "View audit logs by module")
    public ApiResponse<PagedAuditResponse> byModule(@PathVariable String module,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(auditService.byModule(module, PageRequest.of(page, size, Sort.Direction.DESC, "createdAt")),
                servletRequest.getRequestURI());
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','AUDITOR')")
    @Operation(summary = "View audit logs by user")
    public ApiResponse<PagedAuditResponse> byUser(@PathVariable UUID userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(auditService.byUser(userId, PageRequest.of(page, size, Sort.Direction.DESC, "createdAt")),
                servletRequest.getRequestURI());
    }

    @GetMapping("/security")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','AUDITOR')")
    @Operation(summary = "View security audit logs")
    public ApiResponse<PagedAuditResponse> security(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(auditService.security(PageRequest.of(page, size, Sort.Direction.DESC, "createdAt")),
                servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','AUDITOR')")
    @Operation(summary = "View audit statistics")
    public ApiResponse<AuditStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(auditService.statistics(), servletRequest.getRequestURI());
    }

    @GetMapping("/export")
    @PreAuthorize(SUPER_ADMIN)
    @Operation(summary = "Export audit logs")
    public ApiResponse<AuditExportResponse> export(@RequestParam(required = false) String query,
            @RequestParam(required = false) String auditNumber,
            @RequestParam(required = false) String moduleName,
            @RequestParam(required = false) AuditEventType eventType,
            @RequestParam(required = false) AuditSeverity severity,
            @RequestParam(required = false) UUID userId,
            @RequestParam(required = false) String user,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String entityName,
            @RequestParam(required = false) String entityId,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(required = false) String ipAddress,
            @RequestParam(required = false) String correlationId,
            HttpServletRequest servletRequest) {
        AuditSearchRequest request = new AuditSearchRequest(query, auditNumber, moduleName, eventType, severity, userId, user,
                role, entityName, entityId, from, to, ipAddress, correlationId);
        return responseBuilder.success(auditService.export(request), "Audit export generated", servletRequest.getRequestURI());
    }
}
