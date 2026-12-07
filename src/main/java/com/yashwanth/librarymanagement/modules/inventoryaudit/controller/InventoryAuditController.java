package com.yashwanth.librarymanagement.modules.inventoryaudit.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.CreateInventoryAuditRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.ScanInventoryItemRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.StockAdjustmentRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.request.UpdateInventoryAuditRequest;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryAuditReportResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryAuditResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.InventoryDiscrepancyResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.PagedInventoryAuditResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response.StockAdjustmentResponse;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditStatus;
import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditType;
import com.yashwanth.librarymanagement.modules.inventoryaudit.service.InventoryAuditService;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/inventory-audits")
@Tag(name = "Inventory Audit", description = "Inventory audit and stock verification management")
@SecurityRequirement(name = "bearer-jwt")
public class InventoryAuditController {
    private static final String VIEW = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARIAN','INVENTORY_MANAGER','AUDITOR')";
    private static final String CREATE = "hasAnyRole('SUPER_ADMIN','ADMIN','INVENTORY_MANAGER')";
    private static final String WORK = "hasAnyRole('SUPER_ADMIN','ADMIN','INVENTORY_MANAGER','AUDITOR')";
    private static final String APPROVE = "hasAnyRole('SUPER_ADMIN','ADMIN')";

    private final InventoryAuditService inventoryAuditService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize(CREATE)
    @Operation(summary = "Create inventory audit")
    public ApiResponse<InventoryAuditResponse> create(@Valid @RequestBody CreateInventoryAuditRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.create(request, actor.getUsername()),
                "Inventory audit created", servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(VIEW)
    @Operation(summary = "Search inventory audits")
    public ApiResponse<PagedInventoryAuditResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UUID branchId,
            @RequestParam(required = false) AuditStatus status,
            @RequestParam(required = false) AuditType type,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "scheduledDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.search(query, branchId, status, type, from, to,
                PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize(VIEW)
    @Operation(summary = "View inventory audit")
    public ApiResponse<InventoryAuditResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize(CREATE)
    @Operation(summary = "Update planned inventory audit")
    public ApiResponse<InventoryAuditResponse> update(@PathVariable UUID id,
            @Valid @RequestBody UpdateInventoryAuditRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.update(id, request, actor.getUsername()),
                "Inventory audit updated", servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(CREATE)
    @Operation(summary = "Cancel planned inventory audit")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        inventoryAuditService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Inventory audit cancelled", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/start")
    @PreAuthorize(WORK)
    @Operation(summary = "Start inventory audit")
    public ApiResponse<InventoryAuditResponse> start(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.start(id, actor.getUsername()),
                "Inventory audit started", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/pause")
    @PreAuthorize(WORK)
    @Operation(summary = "Pause inventory audit")
    public ApiResponse<InventoryAuditResponse> pause(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.pause(id, actor.getUsername()),
                "Inventory audit paused", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/resume")
    @PreAuthorize(WORK)
    @Operation(summary = "Resume inventory audit")
    public ApiResponse<InventoryAuditResponse> resume(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.resume(id, actor.getUsername()),
                "Inventory audit resumed", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize(WORK)
    @Operation(summary = "Complete inventory audit")
    public ApiResponse<InventoryAuditResponse> complete(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.complete(id, actor.getUsername()),
                "Inventory audit completed", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize(APPROVE)
    @Operation(summary = "Approve completed inventory audit")
    public ApiResponse<InventoryAuditResponse> approve(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.approve(id, actor.getUsername()),
                "Inventory audit approved", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/scan")
    @PreAuthorize(WORK)
    @Operation(summary = "Scan and verify inventory item")
    public ApiResponse<InventoryAuditResponse> scan(@PathVariable UUID id,
            @Valid @RequestBody ScanInventoryItemRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.scan(id, request, actor.getUsername()),
                "Inventory item verified", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/adjust")
    @PreAuthorize(APPROVE)
    @Operation(summary = "Create stock adjustment from audit result")
    public ApiResponse<StockAdjustmentResponse> adjust(@PathVariable UUID id,
            @Valid @RequestBody StockAdjustmentRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.adjust(id, request, actor.getUsername()),
                "Stock adjusted", servletRequest.getRequestURI());
    }

    @GetMapping("/{id}/discrepancies")
    @PreAuthorize(VIEW)
    @Operation(summary = "List audit discrepancies")
    public ApiResponse<List<InventoryDiscrepancyResponse>> discrepancies(@PathVariable UUID id,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.discrepancies(id), servletRequest.getRequestURI());
    }

    @GetMapping("/report")
    @PreAuthorize(VIEW)
    @Operation(summary = "Inventory audit report")
    public ApiResponse<InventoryAuditReportResponse> report(HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryAuditService.report(), servletRequest.getRequestURI());
    }
}
