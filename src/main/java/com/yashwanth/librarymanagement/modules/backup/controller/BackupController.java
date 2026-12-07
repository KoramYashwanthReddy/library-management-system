package com.yashwanth.librarymanagement.modules.backup.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateBackupRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateRestoreRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupDownloadResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupHistoryResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupJobResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupStatisticsResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupVerificationResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.PagedBackupResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.RestoreJobResponse;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupStatus;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;
import com.yashwanth.librarymanagement.modules.backup.entity.TriggerType;
import com.yashwanth.librarymanagement.modules.backup.service.BackupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/backups")
@Tag(name = "Backup & Disaster Recovery", description = "Backup, restore, verification, retention, and disaster recovery")
@SecurityRequirement(name = "bearer-jwt")
public class BackupController {
    private static final String VIEW = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','DATABASE_ADMIN')";
    private static final String MANAGE = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','DATABASE_ADMIN')";
    private static final String RESTORE = "hasRole('SUPER_ADMIN')";

    private final BackupService backupService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize(MANAGE)
    @Operation(summary = "Create manual backup")
    public ApiResponse<BackupJobResponse> create(@Valid @RequestBody CreateBackupRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(backupService.create(request, TriggerType.MANUAL, actor.getUsername()),
                "Backup completed", servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(VIEW)
    @Operation(summary = "Search backup jobs")
    public ApiResponse<PagedBackupResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) BackupType type,
            @RequestParam(required = false) BackupStatus status,
            @RequestParam(required = false) String createdBy,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(required = false) StorageProvider storageProvider,
            @RequestParam(required = false) Boolean encrypted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "startedAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(backupService.search(query, type, status, createdBy, from, to, storageProvider,
                encrypted, PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize(VIEW)
    @Operation(summary = "View backup job")
    public ApiResponse<BackupJobResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(backupService.get(id), servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/verify")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Verify backup checksum and encrypted payload integrity")
    public ApiResponse<BackupVerificationResponse> verify(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(backupService.verify(id, actor.getUsername()), "Backup verified",
                servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/restore")
    @PreAuthorize(RESTORE)
    @Operation(summary = "Restore backup with SUPER_ADMIN approval")
    public ApiResponse<RestoreJobResponse> restore(@PathVariable UUID id, @Valid @RequestBody CreateRestoreRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(backupService.restore(id, request, actor.getUsername()), "Restore completed",
                servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/download")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Download encrypted backup artifact")
    public ApiResponse<BackupDownloadResponse> download(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(backupService.download(id, actor.getUsername()), servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(RESTORE)
    @Operation(summary = "Delete backup artifact")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        backupService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Backup deleted", servletRequest.getRequestURI());
    }

    @GetMapping("/history")
    @PreAuthorize(VIEW)
    @Operation(summary = "Backup and restore audit history")
    public ApiResponse<Page<BackupHistoryResponse>> history(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest servletRequest) {
        return responseBuilder.success(backupService.history(PageRequest.of(page, size)), servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize(VIEW)
    @Operation(summary = "Backup statistics and monitoring metrics")
    public ApiResponse<BackupStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(backupService.statistics(), servletRequest.getRequestURI());
    }
}
