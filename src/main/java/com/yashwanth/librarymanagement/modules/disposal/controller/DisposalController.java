package com.yashwanth.librarymanagement.modules.disposal.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.ApprovalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.CompleteDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.CreateDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.UpdateDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalCertificateResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalReportResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.PagedDisposalResponse;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalStatus;
import com.yashwanth.librarymanagement.modules.disposal.service.DisposalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDate;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/disposals")
@Tag(name = "Book Disposal", description = "Book disposal and weeding management")
@SecurityRequirement(name = "bearer-jwt")
public class DisposalController {
    private static final String VIEW = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARIAN','INVENTORY_MANAGER')";
    private static final String CREATE = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARIAN','INVENTORY_MANAGER')";
    private static final String APPROVE = "hasAnyRole('SUPER_ADMIN','ADMIN')";
    private static final String COMPLETE = "hasAnyRole('SUPER_ADMIN','ADMIN','INVENTORY_MANAGER')";

    private final DisposalService disposalService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize(CREATE)
    @Operation(summary = "Create disposal request")
    public ApiResponse<DisposalResponse> create(@Valid @RequestBody CreateDisposalRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.create(request, actor.getUsername()), "Disposal request created",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(VIEW)
    @Operation(summary = "Search disposal requests")
    public ApiResponse<PagedDisposalResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) DisposalStatus status,
            @RequestParam(required = false) UUID branchId,
            @RequestParam(required = false) String requestedBy,
            @RequestParam(required = false) String approvedBy,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "requestDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.search(query, status, branchId, requestedBy, approvedBy, from, to,
                PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize(VIEW)
    @Operation(summary = "View disposal request")
    public ApiResponse<DisposalResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize(CREATE)
    @Operation(summary = "Update disposal request")
    public ApiResponse<DisposalResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateDisposalRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.update(id, request, actor.getUsername()), "Disposal request updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(CREATE)
    @Operation(summary = "Delete draft disposal request")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        disposalService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Disposal request deleted", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize(CREATE)
    public ApiResponse<DisposalResponse> submit(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.submit(id, actor.getUsername()), "Disposal request submitted",
                servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize(APPROVE)
    public ApiResponse<DisposalResponse> approve(@PathVariable UUID id, @RequestBody ApprovalRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.approve(id, request, actor.getUsername()), "Disposal request approved",
                servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize(APPROVE)
    public ApiResponse<DisposalResponse> reject(@PathVariable UUID id, @RequestBody ApprovalRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.reject(id, request, actor.getUsername()), "Disposal request rejected",
                servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize(COMPLETE)
    public ApiResponse<DisposalResponse> complete(@PathVariable UUID id, @Valid @RequestBody CompleteDisposalRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.complete(id, request, actor.getUsername()), "Disposal completed",
                servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize(CREATE)
    public ApiResponse<DisposalResponse> cancel(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.cancel(id, actor.getUsername()), "Disposal request cancelled",
                servletRequest.getRequestURI());
    }

    @GetMapping("/history")
    @PreAuthorize(VIEW)
    public ApiResponse<PagedDisposalResponse> history(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.search(null, DisposalStatus.COMPLETED, null, null, null, null, null,
                PageRequest.of(page, size, Sort.Direction.DESC, "completedDate")), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}/certificates")
    @PreAuthorize(VIEW)
    public ApiResponse<List<DisposalCertificateResponse>> certificates(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.certificates(id), servletRequest.getRequestURI());
    }

    @GetMapping("/report")
    @PreAuthorize(VIEW)
    public ApiResponse<DisposalReportResponse> report(HttpServletRequest servletRequest) {
        return responseBuilder.success(disposalService.report(), servletRequest.getRequestURI());
    }
}
