package com.yashwanth.librarymanagement.modules.vendor.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.CreateVendorRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.UpdateVendorRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorContactRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorContractRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorDocumentRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.request.VendorPerformanceRequest;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.PagedVendorResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorContactResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorContractResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorDocumentResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorPerformanceResponse;
import com.yashwanth.librarymanagement.modules.vendor.dto.response.VendorResponse;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorStatus;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorType;
import com.yashwanth.librarymanagement.modules.vendor.service.VendorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.math.BigDecimal;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/vendors")
@Tag(name = "Vendors", description = "Vendor and supplier management")
@SecurityRequirement(name = "bearer-jwt")
public class VendorController {
    private static final String VIEW = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER','LIBRARIAN')";
    private static final String MANAGE = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARY_ADMIN','PROCUREMENT_MANAGER')";
    private static final String BLACKLIST = "hasAnyRole('SUPER_ADMIN','ADMIN')";

    private final VendorService vendorService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize(MANAGE)
    @Operation(summary = "Create vendor")
    public ApiResponse<VendorResponse> create(@Valid @RequestBody CreateVendorRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(vendorService.create(request, actor.getUsername()), "Vendor created", servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(VIEW)
    @Operation(summary = "Search vendors")
    public ApiResponse<PagedVendorResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) VendorStatus status,
            @RequestParam(required = false) VendorType vendorType,
            @RequestParam(required = false) Boolean preferredVendor,
            @RequestParam(required = false) UUID branchId,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) String country,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) BigDecimal minRating,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "vendorName") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(vendorService.search(query, status, vendorType, preferredVendor, branchId,
                categoryId, country, city, minRating, PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize(VIEW)
    @Operation(summary = "View vendor")
    public ApiResponse<VendorResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(vendorService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Update vendor")
    public ApiResponse<VendorResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateVendorRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(vendorService.update(id, request, actor.getUsername()), "Vendor updated", servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Deactivate vendor")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        vendorService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Vendor deactivated", servletRequest.getRequestURI());
    }

    @PostMapping("/{id}/activate")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorResponse> activate(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.activate(id, actor.getUsername()), "Vendor activated", req.getRequestURI());
    }

    @PostMapping("/{id}/deactivate")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorResponse> deactivate(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.deactivate(id, actor.getUsername()), "Vendor deactivated", req.getRequestURI());
    }

    @PostMapping("/{id}/blacklist")
    @PreAuthorize(BLACKLIST)
    public ApiResponse<VendorResponse> blacklist(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.blacklist(id, actor.getUsername()), "Vendor blacklisted", req.getRequestURI());
    }

    @PostMapping("/{id}/suspend")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorResponse> suspend(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.suspend(id, actor.getUsername()), "Vendor suspended", req.getRequestURI());
    }

    @PostMapping("/{id}/contacts")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorContactResponse> addContact(@PathVariable UUID id, @Valid @RequestBody VendorContactRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.addContact(id, request, actor.getUsername()), "Vendor contact created", req.getRequestURI());
    }

    @GetMapping("/{id}/contacts")
    @PreAuthorize(VIEW)
    public ApiResponse<List<VendorContactResponse>> contacts(@PathVariable UUID id, HttpServletRequest req) {
        return responseBuilder.success(vendorService.contacts(id), req.getRequestURI());
    }

    @DeleteMapping("/contacts/{contactId}")
    @PreAuthorize(MANAGE)
    public ApiResponse<Void> deleteContact(@PathVariable UUID contactId, @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        vendorService.deleteContact(contactId, actor.getUsername());
        return responseBuilder.success(null, "Vendor contact deleted", req.getRequestURI());
    }

    @PostMapping("/{id}/contracts")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorContractResponse> addContract(@PathVariable UUID id, @Valid @RequestBody VendorContractRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.addContract(id, request, actor.getUsername()), "Vendor contract created", req.getRequestURI());
    }

    @GetMapping("/{id}/contracts")
    @PreAuthorize(VIEW)
    public ApiResponse<List<VendorContractResponse>> contracts(@PathVariable UUID id, HttpServletRequest req) {
        return responseBuilder.success(vendorService.contracts(id), req.getRequestURI());
    }

    @PostMapping("/contracts/{contractId}/renew")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorContractResponse> renew(@PathVariable UUID contractId, @Valid @RequestBody VendorContractRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.renewContract(contractId, request, actor.getUsername()), "Vendor contract renewed", req.getRequestURI());
    }

    @PostMapping("/contracts/{contractId}/terminate")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorContractResponse> terminate(@PathVariable UUID contractId, @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.terminateContract(contractId, actor.getUsername()), "Vendor contract terminated", req.getRequestURI());
    }

    @PostMapping("/{id}/documents")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorDocumentResponse> addDocument(@PathVariable UUID id, @Valid @RequestBody VendorDocumentRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.addDocument(id, request, actor.getUsername()), "Vendor document uploaded", req.getRequestURI());
    }

    @GetMapping("/{id}/documents")
    @PreAuthorize(VIEW)
    public ApiResponse<List<VendorDocumentResponse>> documents(@PathVariable UUID id, HttpServletRequest req) {
        return responseBuilder.success(vendorService.documents(id), req.getRequestURI());
    }

    @DeleteMapping("/documents/{documentId}")
    @PreAuthorize(MANAGE)
    public ApiResponse<Void> deleteDocument(@PathVariable UUID documentId, @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        vendorService.deleteDocument(documentId, actor.getUsername());
        return responseBuilder.success(null, "Vendor document deleted", req.getRequestURI());
    }

    @PostMapping("/{id}/performance")
    @PreAuthorize(MANAGE)
    public ApiResponse<VendorPerformanceResponse> evaluate(@PathVariable UUID id, @Valid @RequestBody VendorPerformanceRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest req) {
        return responseBuilder.success(vendorService.evaluate(id, request, actor.getUsername()), "Vendor performance updated", req.getRequestURI());
    }

    @GetMapping("/{id}/performance")
    @PreAuthorize(VIEW)
    public ApiResponse<List<VendorPerformanceResponse>> performance(@PathVariable UUID id, HttpServletRequest req) {
        return responseBuilder.success(vendorService.performanceHistory(id), req.getRequestURI());
    }
}
