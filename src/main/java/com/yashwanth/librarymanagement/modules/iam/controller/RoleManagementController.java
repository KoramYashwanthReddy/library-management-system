package com.yashwanth.librarymanagement.modules.iam.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.iam.dto.request.AssignPermissionRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.CreateRoleRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdateRoleRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.RoleResponse;
import com.yashwanth.librarymanagement.modules.iam.service.RoleManagementService;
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
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/roles")
@Tag(name = "IAM Roles", description = "Administrative role management")
@SecurityRequirement(name = "bearer-jwt")
public class RoleManagementController {
    private final RoleManagementService roleService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    public ApiResponse<RoleResponse> create(@Valid @RequestBody CreateRoleRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.create(request, actor.getUsername()), "Role created", servletRequest.getRequestURI());
    }

    @GetMapping
    public ApiResponse<List<RoleResponse>> search(@RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.search(query, PageRequest.of(page, size, Sort.by("code"))),
                servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    public ApiResponse<RoleResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    public ApiResponse<RoleResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateRoleRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.update(id, request, actor.getUsername()), "Role updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        roleService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Role deleted", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/clone")
    public ApiResponse<RoleResponse> cloneRole(@PathVariable UUID id, @Valid @RequestBody CreateRoleRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.cloneRole(id, request, actor.getUsername()), "Role cloned",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/enable")
    public ApiResponse<RoleResponse> enable(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.enable(id, actor.getUsername()), "Role enabled",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/disable")
    public ApiResponse<RoleResponse> disable(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.disable(id, actor.getUsername()), "Role disabled",
                servletRequest.getRequestURI());
    }

    @PostMapping("/permissions")
    public ApiResponse<RoleResponse> assignPermission(@Valid @RequestBody AssignPermissionRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.assignPermission(request.roleId(), request.permissionId(), actor.getUsername()),
                "Permission assigned", servletRequest.getRequestURI());
    }

    @DeleteMapping("/{roleId}/permissions/{permissionId}")
    public ApiResponse<RoleResponse> removePermission(@PathVariable UUID roleId, @PathVariable UUID permissionId,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(roleService.removePermission(roleId, permissionId, actor.getUsername()),
                "Permission removed", servletRequest.getRequestURI());
    }
}
