package com.yashwanth.librarymanagement.modules.fine.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.fine.dto.request.CreateFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.request.UpdateFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.request.WaiveFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineDetailsResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineStatisticsResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PagedFineResponse;
import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentStatus;
import com.yashwanth.librarymanagement.modules.fine.service.FineService;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/fines")
@Tag(name = "Fines", description = "Fine and receivable management")
@SecurityRequirement(name = "bearer-jwt")
public class FineController {
    private final FineService fineService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Create manual fine")
    public ApiResponse<FineResponse> create(@Valid @RequestBody CreateFineRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.create(request, actor.getUsername()), "Fine created",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Search fines")
    public ApiResponse<PagedFineResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UUID memberId,
            @RequestParam(required = false) UUID bookId,
            @RequestParam(required = false) FineStatus fineStatus,
            @RequestParam(required = false) FineType fineType,
            @RequestParam(required = false) PaymentStatus paymentStatus,
            @RequestParam(required = false) LocalDate fromDate,
            @RequestParam(required = false) LocalDate toDate,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.searchFines(query, memberId, bookId, fineStatus, fineType,
                paymentStatus, fromDate, toDate, includeDeleted, PageRequest.of(page, size, direction, sortBy)),
                servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View fine")
    public ApiResponse<FineDetailsResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.getFine(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Update fine")
    public ApiResponse<FineResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateFineRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.update(id, request, actor.getUsername()), "Fine updated",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/waive")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Waive fine")
    public ApiResponse<FineResponse> waive(@PathVariable UUID id, @Valid @RequestBody WaiveFineRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.waive(id, request, actor.getUsername()), "Fine waived",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Cancel fine")
    public ApiResponse<FineResponse> cancel(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.cancel(id, actor.getUsername()), "Fine cancelled",
                servletRequest.getRequestURI());
    }

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','MEMBER','FACULTY')")
    @Operation(summary = "View member fines")
    public ApiResponse<List<FineResponse>> getByMember(@PathVariable UUID memberId, HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.getByMember(memberId), servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View fine statistics")
    public ApiResponse<FineStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.statistics(), servletRequest.getRequestURI());
    }
}
