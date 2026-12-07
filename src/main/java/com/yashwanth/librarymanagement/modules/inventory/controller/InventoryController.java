package com.yashwanth.librarymanagement.modules.inventory.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.CreateBookCopyRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateBookCopyConditionRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateBookCopyRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.request.UpdateInventoryStatusRequest;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.BookCopyResponse;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.InventoryStatisticsResponse;
import com.yashwanth.librarymanagement.modules.inventory.dto.response.PagedInventoryResponse;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.service.InventoryService;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/inventory")
@Tag(name = "Inventory", description = "Physical book copy and inventory management")
@SecurityRequirement(name = "bearer-jwt")
public class InventoryController {
    private final InventoryService inventoryService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Register book copy")
    public ApiResponse<BookCopyResponse> register(@Valid @RequestBody CreateBookCopyRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.register(request, actor.getUsername()), "Book copy registered",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "Search inventory")
    public ApiResponse<PagedInventoryResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UUID bookId,
            @RequestParam(required = false) String shelf,
            @RequestParam(required = false) String rack,
            @RequestParam(required = false) InventoryStatus status,
            @RequestParam(required = false) BookCondition condition,
            @RequestParam(required = false) Boolean available,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "inventoryNumber") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.search(query, bookId, shelf, rack, status, condition, available,
                includeDeleted, PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "View inventory statistics")
    public ApiResponse<InventoryStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.statistics(), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "View book copy")
    public ApiResponse<BookCopyResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Update book copy")
    public ApiResponse<BookCopyResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateBookCopyRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.update(id, request, actor.getUsername()), "Book copy updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Soft-delete book copy")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        inventoryService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Inventory deleted", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Restore book copy")
    public ApiResponse<BookCopyResponse> restore(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.restore(id, actor.getUsername()), "Inventory restored",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Change book copy status")
    public ApiResponse<BookCopyResponse> updateStatus(@PathVariable UUID id,
            @Valid @RequestBody UpdateInventoryStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.updateStatus(id, request, actor.getUsername()),
                "Inventory status changed", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/condition")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Change book copy condition")
    public ApiResponse<BookCopyResponse> updateCondition(@PathVariable UUID id,
            @Valid @RequestBody UpdateBookCopyConditionRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.updateCondition(id, request, actor.getUsername()),
                "Book copy condition changed", servletRequest.getRequestURI());
    }

    @GetMapping("/barcode/{barcode}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "Find book copy by barcode")
    public ApiResponse<BookCopyResponse> getByBarcode(@PathVariable String barcode, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.getByBarcode(barcode), servletRequest.getRequestURI());
    }

    @GetMapping("/book/{bookId}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "Find copies by book")
    public ApiResponse<List<BookCopyResponse>> getByBook(@PathVariable UUID bookId, HttpServletRequest servletRequest) {
        return responseBuilder.success(inventoryService.getByBook(bookId), servletRequest.getRequestURI());
    }
}
