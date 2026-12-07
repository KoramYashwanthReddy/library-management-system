package com.yashwanth.librarymanagement.modules.support.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.support.dto.request.CreateSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.request.UpdateOwnSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.request.UpdateSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.response.PagedSupportTicketResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportDocumentationResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportFaqResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportServiceStatusResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportTicketResponse;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketStatus;
import com.yashwanth.librarymanagement.modules.support.service.SupportService;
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
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/support")
@Tag(name = "Support", description = "Support center FAQ, service status, and tickets")
@SecurityRequirement(name = "bearer-jwt")
public class SupportController {
    private static final String AUTHENTICATED =
            "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','PROCUREMENT_MANAGER','INVENTORY_MANAGER','DIGITAL_LIBRARIAN','AUDITOR','FACULTY','MEMBER')";
    private static final String MANAGE =
            "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','DIGITAL_LIBRARIAN')";

    private final SupportService supportService;
    private final ResponseBuilder responseBuilder;

    @GetMapping("/faqs")
    @PreAuthorize(AUTHENTICATED)
    @Operation(summary = "View support knowledge base FAQ")
    public ApiResponse<List<SupportFaqResponse>> faqs(HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.faqs(), servletRequest.getRequestURI());
    }

    @GetMapping("/status")
    @PreAuthorize(AUTHENTICATED)
    @Operation(summary = "View support service status")
    public ApiResponse<SupportServiceStatusResponse> status(HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.status(), servletRequest.getRequestURI());
    }

    @GetMapping("/documentation")
    @PreAuthorize(AUTHENTICATED)
    @Operation(summary = "View support documentation")
    public ApiResponse<SupportDocumentationResponse> documentation(HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.documentation(), servletRequest.getRequestURI());
    }

    @PostMapping("/tickets")
    @PreAuthorize(AUTHENTICATED)
    @Operation(summary = "Submit support ticket")
    public ApiResponse<SupportTicketResponse> create(@Valid @RequestBody CreateSupportTicketRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.create(request, actor), "Support ticket submitted",
                servletRequest.getRequestURI());
    }

    @GetMapping("/tickets")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Search support tickets")
    public ApiResponse<PagedSupportTicketResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) SupportTicketStatus status,
            @RequestParam(required = false) String requesterRole,
            @RequestParam(required = false) String requesterUsername,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.search(query, status, requesterRole, requesterUsername,
                PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/tickets/export")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Export support tickets as CSV")
    public ResponseEntity<byte[]> export(@RequestParam(required = false) String query,
            @RequestParam(required = false) SupportTicketStatus status,
            @RequestParam(required = false) String requesterRole,
            @RequestParam(required = false) String requesterUsername) {
        byte[] content = supportService.exportTickets(query, status, requesterRole, requesterUsername);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"support-tickets.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(content);
    }

    @GetMapping("/tickets/my")
    @PreAuthorize(AUTHENTICATED)
    @Operation(summary = "View my support tickets")
    public ApiResponse<PagedSupportTicketResponse> myTickets(@AuthenticationPrincipal CustomUserDetails actor,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.myTickets(actor, PageRequest.of(page, size,
                Sort.Direction.DESC, "createdAt")), servletRequest.getRequestURI());
    }

    @GetMapping("/tickets/{id}")
    @PreAuthorize(AUTHENTICATED)
    @Operation(summary = "View support ticket")
    public ApiResponse<SupportTicketResponse> get(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.get(id, actor), servletRequest.getRequestURI());
    }

    @PatchMapping("/tickets/{id}/my")
    @PreAuthorize(AUTHENTICATED)
    @Operation(summary = "Update my open support ticket")
    public ApiResponse<SupportTicketResponse> updateOwn(@PathVariable UUID id,
            @Valid @RequestBody UpdateOwnSupportTicketRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.updateOwn(id, request, actor), "Support ticket updated",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/tickets/{id}")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Update support ticket")
    public ApiResponse<SupportTicketResponse> update(@PathVariable UUID id,
            @Valid @RequestBody UpdateSupportTicketRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(supportService.update(id, request, actor.getUsername()), "Support ticket updated",
                servletRequest.getRequestURI());
    }
}
