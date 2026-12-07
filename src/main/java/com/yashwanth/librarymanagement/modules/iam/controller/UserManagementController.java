package com.yashwanth.librarymanagement.modules.iam.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.iam.dto.request.AssignBranchRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.AssignRoleRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.CreateUserRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.ResetUserPasswordRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdateUserRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.PagedUserResponse;
import com.yashwanth.librarymanagement.modules.iam.dto.response.UserResponse;
import com.yashwanth.librarymanagement.modules.iam.service.UserManagementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/users")
@Tag(name = "IAM Users", description = "Administrative user management")
@SecurityRequirement(name = "bearer-jwt")
public class UserManagementController {
    private final UserManagementService userService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @Operation(summary = "Create user")
    public ApiResponse<UserResponse> create(@Valid @RequestBody CreateUserRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.create(request, actor.getUsername()), "User created", servletRequest.getRequestURI());
    }

    @GetMapping
    @Operation(summary = "Search users")
    public ApiResponse<PagedUserResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UserStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "username") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.search(query, status, PageRequest.of(page, size, direction, sortBy)),
                servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get user")
    public ApiResponse<UserResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update user")
    public ApiResponse<UserResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateUserRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.update(id, request, actor.getUsername()), "User updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Soft-delete user")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        userService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "User deleted", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/activate")
    public ApiResponse<UserResponse> activate(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.activate(id, actor.getUsername()), "User activated", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/deactivate")
    public ApiResponse<UserResponse> deactivate(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.deactivate(id, actor.getUsername()), "User deactivated",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/lock")
    public ApiResponse<UserResponse> lock(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.lock(id, actor.getUsername()), "User locked", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/unlock")
    public ApiResponse<UserResponse> unlock(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.unlock(id, actor.getUsername()), "User unlocked", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/reset-password")
    public ApiResponse<UserResponse> resetPassword(@PathVariable UUID id, @Valid @RequestBody ResetUserPasswordRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.resetPassword(id, request, actor.getUsername()), "User password reset",
                servletRequest.getRequestURI());
    }

    @PostMapping("/roles")
    public ApiResponse<UserResponse> assignRole(@Valid @RequestBody AssignRoleRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.assignRole(request.userId(), request.roleId(), actor.getUsername()),
                "Role assigned", servletRequest.getRequestURI());
    }

    @DeleteMapping("/{userId}/roles/{roleId}")
    public ApiResponse<UserResponse> removeRole(@PathVariable UUID userId, @PathVariable UUID roleId,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.removeRole(userId, roleId, actor.getUsername()), "Role removed",
                servletRequest.getRequestURI());
    }

    @PostMapping("/branches")
    public ApiResponse<UserResponse> assignBranch(@Valid @RequestBody AssignBranchRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.assignBranch(request.userId(), request.branchId(), actor.getUsername()),
                "Branch assigned", servletRequest.getRequestURI());
    }

    @DeleteMapping("/{userId}/branches/{branchId}")
    public ApiResponse<UserResponse> removeBranch(@PathVariable UUID userId, @PathVariable UUID branchId,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(userService.removeBranch(userId, branchId, actor.getUsername()), "Branch removed",
                servletRequest.getRequestURI());
    }
}
