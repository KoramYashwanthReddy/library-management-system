package com.yashwanth.librarymanagement.modules.backup.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateBackupScheduleRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.request.UpdateBackupScheduleRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupScheduleResponse;
import com.yashwanth.librarymanagement.modules.backup.service.BackupScheduleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/backup-schedules")
@Tag(name = "Backup Schedules", description = "Scheduled backup policy management")
@SecurityRequirement(name = "bearer-jwt")
public class BackupScheduleController {
    private static final String MANAGE = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','DATABASE_ADMIN')";

    private final BackupScheduleService backupScheduleService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize(MANAGE)
    @Operation(summary = "Create backup schedule")
    public ApiResponse<BackupScheduleResponse> create(@Valid @RequestBody CreateBackupScheduleRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(backupScheduleService.create(request), "Backup schedule created",
                servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Update backup schedule")
    public ApiResponse<BackupScheduleResponse> update(@PathVariable UUID id,
            @Valid @RequestBody UpdateBackupScheduleRequest request, HttpServletRequest servletRequest) {
        return responseBuilder.success(backupScheduleService.update(id, request), "Backup schedule updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Delete backup schedule")
    public ApiResponse<Void> delete(@PathVariable UUID id, HttpServletRequest servletRequest) {
        backupScheduleService.delete(id);
        return responseBuilder.success(null, "Backup schedule deleted", servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(MANAGE)
    @Operation(summary = "List backup schedules")
    public ApiResponse<List<BackupScheduleResponse>> list(HttpServletRequest servletRequest) {
        return responseBuilder.success(backupScheduleService.list(), servletRequest.getRequestURI());
    }
}
