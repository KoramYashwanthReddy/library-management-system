package com.yashwanth.librarymanagement.modules.category.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.category.dto.request.CreateCategoryRequest;
import com.yashwanth.librarymanagement.modules.category.dto.request.UpdateCategoryRequest;
import com.yashwanth.librarymanagement.modules.category.dto.request.UpdateCategoryStatusRequest;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategoryResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategorySummaryResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategoryTreeResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.PagedCategoryResponse;
import com.yashwanth.librarymanagement.modules.category.service.CategoryService;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/categories")
@Tag(name = "Categories", description = "Hierarchical library category management")
@SecurityRequirement(name = "bearer-jwt")
public class CategoryController {
    private final CategoryService categoryService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Create category")
    public ApiResponse<CategoryResponse> create(@Valid @RequestBody CreateCategoryRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(categoryService.create(request, actor.getUsername()), "Category created",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "Search categories")
    public ApiResponse<PagedCategoryResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) Status status,
            @RequestParam(required = false) UUID parentId,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "displayOrder") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(categoryService.search(query, status, parentId, includeDeleted,
                PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "View category details")
    public ApiResponse<CategoryResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(categoryService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Update category")
    public ApiResponse<CategoryResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateCategoryRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(categoryService.update(id, request, actor.getUsername()), "Category updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Soft-delete category")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        categoryService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Category deleted", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Restore soft-deleted category")
    public ApiResponse<CategoryResponse> restore(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(categoryService.restore(id, actor.getUsername()), "Category restored",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Change category status")
    public ApiResponse<CategoryResponse> updateStatus(@PathVariable UUID id,
            @Valid @RequestBody UpdateCategoryStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(categoryService.updateStatus(id, request, actor.getUsername()), "Category status changed",
                servletRequest.getRequestURI());
    }

    @GetMapping("/tree")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "View full category tree")
    public ApiResponse<List<CategoryTreeResponse>> tree(HttpServletRequest servletRequest) {
        return responseBuilder.success(categoryService.tree(), servletRequest.getRequestURI());
    }

    @GetMapping("/root")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "View root categories")
    public ApiResponse<List<CategorySummaryResponse>> root(HttpServletRequest servletRequest) {
        return responseBuilder.success(categoryService.rootCategories(), servletRequest.getRequestURI());
    }
}
