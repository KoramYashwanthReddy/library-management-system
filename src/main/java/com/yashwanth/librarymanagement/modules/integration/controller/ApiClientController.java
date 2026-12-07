package com.yashwanth.librarymanagement.modules.integration.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateApiClientRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.request.UpdateApiClientRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiClientResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.PagedApiClientResponse;
import com.yashwanth.librarymanagement.modules.integration.service.ApiPlatformService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/api-clients")
@Tag(name = "API Clients", description = "External API client lifecycle management")
@SecurityRequirement(name = "bearer-jwt")
public class ApiClientController {
    private static final String API_ADMIN = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','API_ADMIN')";

    private final ApiPlatformService apiPlatformService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Register API client")
    public ApiResponse<ApiClientResponse> create(@Valid @RequestBody CreateApiClientRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(apiPlatformService.createClient(request, actor.getUsername()), "API client created",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Search API clients")
    public ApiResponse<PagedApiClientResponse> search(@RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction, HttpServletRequest servletRequest) {
        return responseBuilder.success(apiPlatformService.clients(query, PageRequest.of(page, size, direction, sortBy)),
                servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Update API client")
    public ApiResponse<ApiClientResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateApiClientRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(apiPlatformService.updateClient(id, request, actor.getUsername()),
                "API client updated", servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Revoke API client")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        apiPlatformService.deleteClient(id, actor.getUsername());
        return responseBuilder.success(null, "API client revoked", servletRequest.getRequestURI());
    }
}
