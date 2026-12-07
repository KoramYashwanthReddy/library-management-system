package com.yashwanth.librarymanagement.modules.book.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.book.dto.request.CreateBookRequest;
import com.yashwanth.librarymanagement.modules.book.dto.request.UpdateBookRequest;
import com.yashwanth.librarymanagement.modules.book.dto.request.UpdateBookStatusRequest;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookDetailsResponse;
import com.yashwanth.librarymanagement.modules.book.dto.response.BookResponse;
import com.yashwanth.librarymanagement.modules.book.dto.response.PagedBookResponse;
import com.yashwanth.librarymanagement.modules.book.entity.BookFormat;
import com.yashwanth.librarymanagement.modules.book.service.BookService;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/books")
@Tag(name = "Books", description = "Logical book catalog management")
@SecurityRequirement(name = "bearer-jwt")
public class BookController {
    private final BookService bookService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Create book")
    public ApiResponse<BookResponse> create(@Valid @RequestBody CreateBookRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(bookService.create(request, actor.getUsername()), "Book created",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER','FACULTY')")
    @Operation(summary = "Search books")
    public ApiResponse<PagedBookResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UUID authorId,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) UUID publisherId,
            @RequestParam(required = false) Integer publicationYear,
            @RequestParam(required = false) Language language,
            @RequestParam(required = false) BookFormat bookFormat,
            @RequestParam(required = false) Status status,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "title") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(bookService.search(query, authorId, categoryId, publisherId, publicationYear,
                language, bookFormat, status, includeDeleted, PageRequest.of(page, size, direction, sortBy)),
                servletRequest.getRequestURI());
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER','FACULTY')")
    @Operation(summary = "Global book search")
    public ApiResponse<PagedBookResponse> globalSearch(@RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(bookService.search(query, null, null, null, null, null, null, null, false,
                PageRequest.of(page, size, Sort.by("title"))), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER','FACULTY')")
    @Operation(summary = "View book details")
    public ApiResponse<BookDetailsResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(bookService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Update book")
    public ApiResponse<BookResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateBookRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(bookService.update(id, request, actor.getUsername()), "Book updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Soft-delete book")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        bookService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Book deleted", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Restore soft-deleted book")
    public ApiResponse<BookResponse> restore(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(bookService.restore(id, actor.getUsername()), "Book restored",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Change book status")
    public ApiResponse<BookResponse> updateStatus(@PathVariable UUID id, @Valid @RequestBody UpdateBookStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(bookService.updateStatus(id, request, actor.getUsername()), "Book status changed",
                servletRequest.getRequestURI());
    }
}
