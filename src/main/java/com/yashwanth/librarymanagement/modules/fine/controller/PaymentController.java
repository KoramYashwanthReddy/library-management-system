package com.yashwanth.librarymanagement.modules.fine.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.fine.dto.request.PaymentRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PagedPaymentResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PaymentResponse;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentMethod;
import com.yashwanth.librarymanagement.modules.fine.service.FineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDate;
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
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/payments")
@Tag(name = "Payments", description = "Fine payment collection and audit trail")
@SecurityRequirement(name = "bearer-jwt")
public class PaymentController {
    private final FineService fineService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Collect fine payment")
    public ApiResponse<PaymentResponse> collect(@Valid @RequestBody PaymentRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.collectPayment(request, actor.getUsername()), "Payment collected",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Search payments")
    public ApiResponse<PagedPaymentResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UUID memberId,
            @RequestParam(required = false) UUID fineId,
            @RequestParam(required = false) PaymentMethod method,
            @RequestParam(required = false) LocalDate fromDate,
            @RequestParam(required = false) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "paymentDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.searchPayments(query, memberId, fineId, method, fromDate, toDate,
                PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View payment")
    public ApiResponse<PaymentResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(fineService.getPayment(id), servletRequest.getRequestURI());
    }
}
