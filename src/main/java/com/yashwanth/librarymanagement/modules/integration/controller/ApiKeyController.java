package com.yashwanth.librarymanagement.modules.integration.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateApiKeyRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiKeyResponse;
import com.yashwanth.librarymanagement.modules.integration.service.ApiPlatformService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/api-keys")
@Tag(name = "API Keys", description = "API key generation, rotation, and revocation")
@SecurityRequirement(name = "bearer-jwt")
public class ApiKeyController {
    private static final String API_ADMIN = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','API_ADMIN')";

    private final ApiPlatformService apiPlatformService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Generate API key")
    public ApiResponse<ApiKeyResponse> create(@Valid @RequestBody CreateApiKeyRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(apiPlatformService.createKey(request, actor.getUsername()), "API key generated",
                servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/rotate")
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Rotate API key")
    public ApiResponse<ApiKeyResponse> rotate(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(apiPlatformService.rotateKey(id, actor.getUsername()), "API key rotated",
                servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/revoke")
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Revoke API key")
    public ApiResponse<ApiKeyResponse> revoke(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(apiPlatformService.revokeKey(id, actor.getUsername()), "API key revoked",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "List API keys")
    public ApiResponse<List<ApiKeyResponse>> keys(HttpServletRequest servletRequest) {
        return responseBuilder.success(apiPlatformService.keys(), servletRequest.getRequestURI());
    }
}
