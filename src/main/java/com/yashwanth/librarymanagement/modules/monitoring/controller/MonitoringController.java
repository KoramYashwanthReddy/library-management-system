package com.yashwanth.librarymanagement.modules.monitoring.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.monitoring.dto.AlertResponse;
import com.yashwanth.librarymanagement.modules.monitoring.dto.HealthSnapshotResponse;
import com.yashwanth.librarymanagement.modules.monitoring.dto.LogLevelChangeRequest;
import com.yashwanth.librarymanagement.modules.monitoring.dto.LogLevelResponse;
import com.yashwanth.librarymanagement.modules.monitoring.dto.MetricSnapshotResponse;
import com.yashwanth.librarymanagement.modules.monitoring.service.AlertManagerService;
import com.yashwanth.librarymanagement.modules.monitoring.service.ApplicationHealthService;
import com.yashwanth.librarymanagement.modules.monitoring.service.LoggingConfigurationService;
import com.yashwanth.librarymanagement.modules.monitoring.service.MetricsService;
import com.yashwanth.librarymanagement.modules.monitoring.service.MonitoringDashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/monitoring")
@Tag(name = "Monitoring", description = "Observability, health, logging, metrics, alerts, and production diagnostics")
@SecurityRequirement(name = "bearer-jwt")
public class MonitoringController {
    private static final String VIEW = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','DEVOPS','SRE','AUDITOR','LIBRARIAN')";
    private static final String MANAGE_LOGS = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','DEVOPS','SRE')";

    private final MetricsService metricsService;
    private final ApplicationHealthService healthService;
    private final AlertManagerService alertManagerService;
    private final LoggingConfigurationService loggingConfigurationService;
    private final MonitoringDashboardService dashboardService;
    private final ResponseBuilder responseBuilder;

    @GetMapping("/metrics")
    @PreAuthorize(VIEW)
    @Operation(summary = "View all monitoring metrics")
    public ApiResponse<MetricSnapshotResponse> metrics(HttpServletRequest servletRequest) {
        return responseBuilder.success(metricsService.all(), servletRequest.getRequestURI());
    }

    @GetMapping("/health")
    @PreAuthorize(VIEW)
    @Operation(summary = "View application health")
    public ApiResponse<HealthSnapshotResponse> health(HttpServletRequest servletRequest) {
        return responseBuilder.success(healthService.health(), servletRequest.getRequestURI());
    }

    @GetMapping("/business")
    @PreAuthorize(VIEW)
    @Operation(summary = "View business metrics")
    public ApiResponse<Map<String, Object>> business(HttpServletRequest servletRequest) {
        return responseBuilder.success(metricsService.business(), servletRequest.getRequestURI());
    }

    @GetMapping("/system")
    @PreAuthorize(VIEW)
    @Operation(summary = "View JVM and system metrics")
    public ApiResponse<Map<String, Object>> system(HttpServletRequest servletRequest) {
        return responseBuilder.success(metricsService.system(), servletRequest.getRequestURI());
    }

    @GetMapping("/database")
    @PreAuthorize(VIEW)
    @Operation(summary = "View database metrics")
    public ApiResponse<Map<String, Object>> database(HttpServletRequest servletRequest) {
        return responseBuilder.success(metricsService.database(), servletRequest.getRequestURI());
    }

    @GetMapping("/api")
    @PreAuthorize(VIEW)
    @Operation(summary = "View API metrics")
    public ApiResponse<Map<String, Object>> api(HttpServletRequest servletRequest) {
        return responseBuilder.success(metricsService.api(), servletRequest.getRequestURI());
    }

    @GetMapping("/security")
    @PreAuthorize(VIEW)
    @Operation(summary = "View security metrics")
    public ApiResponse<Map<String, Object>> security(HttpServletRequest servletRequest) {
        return responseBuilder.success(metricsService.security(), servletRequest.getRequestURI());
    }

    @GetMapping("/logs")
    @PreAuthorize(VIEW)
    @Operation(summary = "View runtime logger levels")
    public ApiResponse<List<LogLevelResponse>> logs(HttpServletRequest servletRequest) {
        return responseBuilder.success(loggingConfigurationService.levels(), servletRequest.getRequestURI());
    }

    @PostMapping("/log-level")
    @PreAuthorize(MANAGE_LOGS)
    @Operation(summary = "Change runtime logger level")
    public ApiResponse<LogLevelResponse> logLevel(@Valid @RequestBody LogLevelChangeRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(loggingConfigurationService.change(request), "Log level updated",
                servletRequest.getRequestURI());
    }

    @GetMapping("/alerts")
    @PreAuthorize(VIEW)
    @Operation(summary = "View generated monitoring alerts")
    public ApiResponse<List<AlertResponse>> alerts(HttpServletRequest servletRequest) {
        return responseBuilder.success(alertManagerService.alerts(), servletRequest.getRequestURI());
    }

    @GetMapping("/dashboards")
    @PreAuthorize(VIEW)
    @Operation(summary = "View Grafana dashboard definitions")
    public ApiResponse<Map<String, Object>> dashboards(HttpServletRequest servletRequest) {
        return responseBuilder.success(dashboardService.grafanaDashboardDefinitions(), servletRequest.getRequestURI());
    }
}
