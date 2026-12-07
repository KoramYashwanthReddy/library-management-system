package com.yashwanth.librarymanagement.modules.reservation.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.reservation.dto.request.CreateReservationRequest;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.PagedReservationResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationDetailsResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import com.yashwanth.librarymanagement.modules.reservation.service.ReservationService;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/reservations")
@Tag(name = "Reservations", description = "Reservation and waitlist management")
@SecurityRequirement(name = "bearer-jwt")
public class ReservationController {
    private final ReservationService reservationService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','MEMBER','FACULTY')")
    @Operation(summary = "Create reservation")
    public ApiResponse<ReservationResponse> create(@Valid @RequestBody CreateReservationRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(reservationService.create(request, actor.getUsername()), "Reservation created",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Search reservations")
    public ApiResponse<PagedReservationResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UUID memberId,
            @RequestParam(required = false) UUID bookId,
            @RequestParam(required = false) ReservationStatus status,
            @RequestParam(required = false) Integer queuePosition,
            @RequestParam(required = false) LocalDate reservationDate,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "reservationDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(reservationService.search(query, memberId, bookId, status, queuePosition,
                reservationDate, includeDeleted, PageRequest.of(page, size, direction, sortBy)),
                servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View reservation")
    public ApiResponse<ReservationDetailsResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(reservationService.get(id), servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','MEMBER','FACULTY')")
    @Operation(summary = "Cancel reservation")
    public ApiResponse<ReservationResponse> cancel(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(reservationService.cancel(id, actor.getUsername()), "Reservation cancelled",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/collect")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Collect reserved book")
    public ApiResponse<ReservationResponse> collect(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(reservationService.collect(id, actor.getUsername()), "Reservation collected",
                servletRequest.getRequestURI());
    }

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','MEMBER','FACULTY')")
    @Operation(summary = "View member reservations")
    public ApiResponse<List<ReservationResponse>> getByMember(@PathVariable UUID memberId,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(reservationService.getByMember(memberId), servletRequest.getRequestURI());
    }

    @GetMapping("/book/{bookId}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View book reservations")
    public ApiResponse<List<ReservationResponse>> getByBook(@PathVariable UUID bookId, HttpServletRequest servletRequest) {
        return responseBuilder.success(reservationService.getByBook(bookId), servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View reservation statistics")
    public ApiResponse<ReservationStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(reservationService.statistics(), servletRequest.getRequestURI());
    }
}
