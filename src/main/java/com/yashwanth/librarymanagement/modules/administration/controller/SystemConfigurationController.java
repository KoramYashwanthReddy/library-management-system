package com.yashwanth.librarymanagement.modules.administration.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.administration.dto.request.CreateConfigurationRequest;
import com.yashwanth.librarymanagement.modules.administration.dto.request.UpdateConfigurationRequest;
import com.yashwanth.librarymanagement.modules.administration.dto.response.ConfigurationResponse;
import com.yashwanth.librarymanagement.modules.administration.dto.response.PagedConfigurationResponse;
import com.yashwanth.librarymanagement.modules.administration.dto.response.SystemInfoResponse;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationCategory;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationDataType;
import com.yashwanth.librarymanagement.modules.administration.service.SystemConfigurationService;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@Tag(name = "Administration", description = "Library administration and system configuration")
@SecurityRequirement(name = "bearer-jwt")
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/admin")
public class SystemConfigurationController {
    private static final String ADMIN_ROLES = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN')";
    private static final String READ_ROLES = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','LIBRARIAN')";

    private final SystemConfigurationService configurationService;
    private final ResponseBuilder responseBuilder;

    @PostMapping("/configurations")
    @PreAuthorize(ADMIN_ROLES)
    @Operation(summary = "Create system configuration")
    public ApiResponse<ConfigurationResponse> create(@Valid @RequestBody CreateConfigurationRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(configurationService.create(request, actor.getUsername()), "Configuration created",
                servletRequest.getRequestURI());
    }

    @GetMapping("/configurations")
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "Search system configurations")
    public ApiResponse<PagedConfigurationResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) ConfigurationCategory category,
            @RequestParam(required = false) ConfigurationDataType dataType,
            @RequestParam(required = false) Boolean editable,
            @RequestParam(required = false) Boolean encrypted,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "configurationKey") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(configurationService.search(query, category, dataType, editable, encrypted, includeDeleted,
                PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/configurations/{id}")
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "View system configuration")
    public ApiResponse<ConfigurationResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(configurationService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/configurations/{id}")
    @PreAuthorize(ADMIN_ROLES)
    @Operation(summary = "Update system configuration")
    public ApiResponse<ConfigurationResponse> update(@PathVariable UUID id,
            @Valid @RequestBody UpdateConfigurationRequest request, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(configurationService.update(id, request, actor.getUsername()), "Configuration updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/configurations/{id}")
    @PreAuthorize(ADMIN_ROLES)
    @Operation(summary = "Delete system configuration")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        configurationService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Configuration deleted", servletRequest.getRequestURI());
    }

    @GetMapping("/configurations/category/{category}")
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "View configurations by category")
    public ApiResponse<List<ConfigurationResponse>> byCategory(@PathVariable ConfigurationCategory category,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(configurationService.byCategory(category), servletRequest.getRequestURI());
    }

    @GetMapping("/system-info")
    @PreAuthorize(ADMIN_ROLES)
    @Operation(summary = "View system information")
    public ApiResponse<SystemInfoResponse> systemInfo(HttpServletRequest servletRequest) {
        return responseBuilder.success(configurationService.systemInfo(), servletRequest.getRequestURI());
    }

    @PostMapping("/cache/refresh")
    @PreAuthorize(ADMIN_ROLES)
    @Operation(summary = "Refresh administration cache")
    public ApiResponse<Void> refreshCache(HttpServletRequest servletRequest) {
        configurationService.refreshCache();
        return responseBuilder.success(null, "Configuration cache refreshed", servletRequest.getRequestURI());
    }
}
