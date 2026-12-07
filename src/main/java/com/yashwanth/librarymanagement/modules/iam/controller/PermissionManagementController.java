package com.yashwanth.librarymanagement.modules.iam.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.iam.dto.request.CreatePermissionRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdatePermissionRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.PermissionResponse;
import com.yashwanth.librarymanagement.modules.iam.entity.PermissionCategory;
import com.yashwanth.librarymanagement.modules.iam.service.PermissionManagementService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/permissions")
@Tag(name = "IAM Permissions", description = "Administrative permission management")
@SecurityRequirement(name = "bearer-jwt")
public class PermissionManagementController {
    private final PermissionManagementService permissionService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    public ApiResponse<PermissionResponse> create(@Valid @RequestBody CreatePermissionRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(permissionService.create(request, actor.getUsername()), "Permission created",
                servletRequest.getRequestURI());
    }

    @GetMapping
    public ApiResponse<List<PermissionResponse>> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) PermissionCategory category,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(permissionService.search(query, category, PageRequest.of(page, size, Sort.by("code"))),
                servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    public ApiResponse<PermissionResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(permissionService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    public ApiResponse<PermissionResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdatePermissionRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(permissionService.update(id, request, actor.getUsername()), "Permission updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        permissionService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Permission deleted", servletRequest.getRequestURI());
    }
}
