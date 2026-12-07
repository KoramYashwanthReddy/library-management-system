package com.yashwanth.librarymanagement.modules.integration.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateWebhookRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.request.TestWebhookRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.response.WebhookDeliveryResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.WebhookResponse;
import com.yashwanth.librarymanagement.modules.integration.service.WebhookService;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/webhooks")
@Tag(name = "Webhooks", description = "Webhook registration, signing, and test delivery")
@SecurityRequirement(name = "bearer-jwt")
public class WebhookController {
    private static final String API_ADMIN = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','API_ADMIN')";

    private final WebhookService webhookService;
    private final ResponseBuilder responseBuilder;

    @GetMapping
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "List webhooks")
    public ApiResponse<List<WebhookResponse>> list(HttpServletRequest servletRequest) {
        return responseBuilder.success(webhookService.list(), servletRequest.getRequestURI());
    }

    @PostMapping
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Register webhook")
    public ApiResponse<WebhookResponse> create(@Valid @RequestBody CreateWebhookRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(webhookService.create(request, actor.getUsername()), "Webhook registered",
                servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Update webhook")
    public ApiResponse<WebhookResponse> update(@PathVariable UUID id, @Valid @RequestBody CreateWebhookRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(webhookService.update(id, request, actor.getUsername()), "Webhook updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Disable webhook")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        webhookService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Webhook disabled", servletRequest.getRequestURI());
    }

    @PostMapping("/test")
    @PreAuthorize(API_ADMIN)
    @Operation(summary = "Generate signed webhook test payload")
    public ApiResponse<WebhookDeliveryResponse> test(@Valid @RequestBody TestWebhookRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(webhookService.test(request, actor.getUsername()), "Webhook test generated",
                servletRequest.getRequestURI());
    }
}
