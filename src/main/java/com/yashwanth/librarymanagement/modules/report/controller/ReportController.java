package com.yashwanth.librarymanagement.modules.report.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.report.dto.request.GenerateReportRequest;
import com.yashwanth.librarymanagement.modules.report.dto.response.PagedReportResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportDownloadResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportStatisticsResponse;
import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.entity.ReportType;
import com.yashwanth.librarymanagement.modules.report.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/reports")
@Tag(name = "Reports", description = "Reporting and document generation")
@SecurityRequirement(name = "bearer-jwt")
public class ReportController {
    private final ReportService reportService;
    private final ResponseBuilder responseBuilder;

    @PostMapping("/generate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Generate report")
    public ApiResponse<ReportResponse> generate(@Valid @RequestBody GenerateReportRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(reportService.generate(request, actor.getUsername()), "Report generated",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER','AUDITOR')")
    @Operation(summary = "Search generated reports")
    public ApiResponse<PagedReportResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) String generatedBy,
            @RequestParam(required = false) ReportType reportType,
            @RequestParam(required = false) ExportFormat exportFormat,
            @RequestParam(required = false) Instant generatedFrom,
            @RequestParam(required = false) Instant generatedTo,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "generatedTime") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(reportService.search(query, generatedBy, reportType, exportFormat,
                generatedFrom, generatedTo, includeDeleted, PageRequest.of(page, size, direction, sortBy)),
                servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER','AUDITOR')")
    @Operation(summary = "View report metadata")
    public ApiResponse<ReportResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(reportService.get(id), servletRequest.getRequestURI());
    }

    @GetMapping("/download/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER','AUDITOR')")
    @Operation(summary = "Download generated report")
    public ApiResponse<ReportDownloadResponse> download(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(reportService.download(id), servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN')")
    @Operation(summary = "Delete report")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        reportService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Report deleted", servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','AUDITOR')")
    @Operation(summary = "View report statistics")
    public ApiResponse<ReportStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(reportService.statistics(), servletRequest.getRequestURI());
    }
}
