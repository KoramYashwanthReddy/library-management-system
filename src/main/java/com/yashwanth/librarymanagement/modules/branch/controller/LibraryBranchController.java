package com.yashwanth.librarymanagement.modules.branch.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.branch.dto.request.CreateBranchRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.request.TransferInventoryRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.request.UpdateBranchRequest;
import com.yashwanth.librarymanagement.modules.branch.dto.response.BranchResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.BranchStatisticsResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.InventoryTransferResponse;
import com.yashwanth.librarymanagement.modules.branch.dto.response.PagedBranchResponse;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchType;
import com.yashwanth.librarymanagement.modules.branch.service.LibraryBranchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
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
@Tag(name = "Branch Management", description = "Multi-branch, campus, and library network operations")
@SecurityRequirement(name = "bearer-jwt")
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/branches")
public class LibraryBranchController {
    private static final String MANAGE_ROLES = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN','INVENTORY_MANAGER')";
    private static final String OPERATION_ROLES = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')";
    private static final String READ_ROLES = "hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')";

    private final LibraryBranchService branchService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize(MANAGE_ROLES)
    @Operation(summary = "Create branch", description = "Creates a campus, department, archive, digital, mobile, or central library branch.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Branch created"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden")
    })
    public ApiResponse<BranchResponse> create(@Valid @RequestBody CreateBranchRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(branchService.create(request, actor.getUsername()), "Branch created", servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "Search branches", description = "Searches branch records by code, name, location, status, type, or manager.")
    public ApiResponse<PagedBranchResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) BranchType branchType,
            @RequestParam(required = false) BranchStatus status,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String country,
            @RequestParam(required = false) UUID managerId,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "branchCode") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(branchService.search(query, branchType, status, city, country, managerId, includeDeleted,
                PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "View branch")
    public ApiResponse<BranchResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(branchService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize(MANAGE_ROLES)
    @Operation(summary = "Update branch")
    public ApiResponse<BranchResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateBranchRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(branchService.update(id, request, actor.getUsername()), "Branch updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(MANAGE_ROLES)
    @Operation(summary = "Deactivate branch")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        branchService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Branch deactivated", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/restore")
    @PreAuthorize(MANAGE_ROLES)
    @Operation(summary = "Restore branch")
    public ApiResponse<BranchResponse> restore(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(branchService.restore(id, actor.getUsername()), "Branch restored", servletRequest.getRequestURI());
    }

    @PostMapping("/transfers")
    @PreAuthorize(OPERATION_ROLES)
    @Operation(summary = "Transfer inventory", description = "Transfers available book copies between active branches and records transfer history.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(examples = @ExampleObject("""
                    {"sourceBranchId":"00000000-0000-0000-0000-000000000001","destinationBranchId":"00000000-0000-0000-0000-000000000002","bookCopyIds":["00000000-0000-0000-0000-000000000003"],"reason":"Semester collection balancing"}
                    """))))
    public ApiResponse<List<InventoryTransferResponse>> transfer(@Valid @RequestBody TransferInventoryRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(branchService.transferInventory(request, actor.getUsername()), "Inventory transfer completed",
                servletRequest.getRequestURI());
    }

    @GetMapping("/transfers")
    @PreAuthorize(OPERATION_ROLES)
    @Operation(summary = "List inventory transfer history")
    public ApiResponse<List<InventoryTransferResponse>> transferHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(branchService.transferHistory(PageRequest.of(page, size)),
                servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize(OPERATION_ROLES)
    @Operation(summary = "View branch statistics")
    public ApiResponse<BranchStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(branchService.statistics(), servletRequest.getRequestURI());
    }
}
