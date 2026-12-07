package com.yashwanth.librarymanagement.modules.circulation.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.circulation.dto.request.IssueBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.request.RenewBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.request.ReturnBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationDetailsResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.PagedCirculationResponse;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.service.CirculationService;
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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/circulation")
@Tag(name = "Circulation", description = "Book issue, return, and renewal management")
@SecurityRequirement(name = "bearer-jwt")
public class CirculationController {
    private final CirculationService circulationService;
    private final ResponseBuilder responseBuilder;

    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Issue book")
    public ApiResponse<CirculationResponse> issue(@Valid @RequestBody IssueBookRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.issue(request, actor.getUsername()), "Book issued",
                servletRequest.getRequestURI());
    }

    @PostMapping("/return")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Return book")
    public ApiResponse<CirculationResponse> returnBook(@Valid @RequestBody ReturnBookRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.returnBook(request, actor.getUsername()), "Book returned",
                servletRequest.getRequestURI());
    }

    @PostMapping("/renew")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Renew book")
    public ApiResponse<CirculationResponse> renew(@Valid @RequestBody RenewBookRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.renew(request, actor.getUsername()), "Book renewed",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Search circulation transactions")
    public ApiResponse<PagedCirculationResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UUID memberId,
            @RequestParam(required = false) UUID bookId,
            @RequestParam(required = false) String barcode,
            @RequestParam(required = false) LocalDate issueDate,
            @RequestParam(required = false) LocalDate returnDate,
            @RequestParam(required = false) CirculationStatus status,
            @RequestParam(required = false) Boolean overdue,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "issueDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.search(query, memberId, bookId, barcode, issueDate,
                returnDate, status, overdue, includeDeleted, PageRequest.of(page, size, direction, sortBy)),
                servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View circulation transaction")
    public ApiResponse<CirculationDetailsResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.get(id), servletRequest.getRequestURI());
    }

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','MEMBER','FACULTY')")
    @Operation(summary = "View member circulation history")
    public ApiResponse<List<CirculationResponse>> getByMember(@PathVariable UUID memberId,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.getByMember(memberId), servletRequest.getRequestURI());
    }

    @GetMapping("/book/{bookId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View book circulation history")
    public ApiResponse<List<CirculationResponse>> getByBook(@PathVariable UUID bookId,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.getByBook(bookId), servletRequest.getRequestURI());
    }

    @GetMapping("/overdue")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View overdue circulation transactions")
    public ApiResponse<PagedCirculationResponse> overdue(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.overdue(PageRequest.of(page, size,
                Sort.by(Sort.Direction.ASC, "dueDate"))), servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View circulation statistics")
    public ApiResponse<CirculationStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(circulationService.statistics(), servletRequest.getRequestURI());
    }
}
