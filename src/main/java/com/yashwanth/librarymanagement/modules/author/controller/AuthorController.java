package com.yashwanth.librarymanagement.modules.author.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.author.dto.request.CreateAuthorRequest;
import com.yashwanth.librarymanagement.modules.author.dto.request.UpdateAuthorRequest;
import com.yashwanth.librarymanagement.modules.author.dto.request.UpdateAuthorStatusRequest;
import com.yashwanth.librarymanagement.modules.author.dto.response.AuthorResponse;
import com.yashwanth.librarymanagement.modules.author.dto.response.PagedAuthorResponse;
import com.yashwanth.librarymanagement.modules.author.service.AuthorService;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/authors")
@Tag(name = "Authors", description = "Author master data management")
@SecurityRequirement(name = "bearer-jwt")
public class AuthorController {
    private final AuthorService authorService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Create author")
    public ApiResponse<AuthorResponse> create(@Valid @RequestBody CreateAuthorRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(authorService.create(request, actor.getUsername()), "Author created",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "Search authors")
    public ApiResponse<PagedAuthorResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) String nationality,
            @RequestParam(required = false) Status status,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "fullName") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(authorService.search(query, nationality, status, includeDeleted,
                PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "View author")
    public ApiResponse<AuthorResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(authorService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Update author")
    public ApiResponse<AuthorResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateAuthorRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(authorService.update(id, request, actor.getUsername()), "Author updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Soft-delete author")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        authorService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Author deleted", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Restore soft-deleted author")
    public ApiResponse<AuthorResponse> restore(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(authorService.restore(id, actor.getUsername()), "Author restored",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Change author status")
    public ApiResponse<AuthorResponse> updateStatus(@PathVariable UUID id,
            @Valid @RequestBody UpdateAuthorStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(authorService.updateStatus(id, request, actor.getUsername()), "Author status changed",
                servletRequest.getRequestURI());
    }
}
