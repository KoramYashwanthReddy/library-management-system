package com.yashwanth.librarymanagement.modules.auth.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberApprovalRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberRegistrationRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberRejectionRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.RequestRegistrationOtpRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.VerifyRegistrationOtpRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.response.RegistrationOtpVerificationResponse;
import com.yashwanth.librarymanagement.modules.auth.dto.response.RegistrationResponse;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.auth.service.MemberRegistrationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/registration")
@Tag(name = "Member Registration", description = "Member self-registration and approval workflow")
public class MemberRegistrationController {
    private static final String APPROVE_MEMBERS = "hasAuthority('MEMBER_APPROVE')";
    private static final String REJECT_MEMBERS = "hasAuthority('MEMBER_REJECT')";

    private final MemberRegistrationService registrationService;
    private final ResponseBuilder responseBuilder;

    @PostMapping("/members/request-otp")
    @Operation(summary = "Send member registration OTP")
    public ApiResponse<RegistrationResponse> requestOtp(@Valid @RequestBody RequestRegistrationOtpRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(registrationService.requestOtp(request), "Registration OTP sent",
                servletRequest.getRequestURI());
    }

    @PostMapping("/members/verify-otp")
    @Operation(summary = "Verify member registration OTP")
    public ApiResponse<RegistrationOtpVerificationResponse> verifyOtp(@Valid @RequestBody VerifyRegistrationOtpRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(registrationService.verifyOtp(request), "Registration OTP verified",
                servletRequest.getRequestURI());
    }

    @PostMapping("/members")
    @Operation(summary = "Submit member self-registration")
    public ApiResponse<RegistrationResponse> register(@Valid @RequestBody MemberRegistrationRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(registrationService.register(request), "Registration submitted",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/members/{userId}/approve")
    @PreAuthorize(APPROVE_MEMBERS)
    @SecurityRequirement(name = "bearer-jwt")
    @Operation(summary = "Approve pending member registration")
    public ApiResponse<RegistrationResponse> approve(@PathVariable UUID userId,
            @Valid @RequestBody MemberApprovalRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(registrationService.approve(userId, request, actor.getUsername()),
                "Registration approved", servletRequest.getRequestURI());
    }

    @PatchMapping("/members/{userId}/reject")
    @PreAuthorize(REJECT_MEMBERS)
    @SecurityRequirement(name = "bearer-jwt")
    @Operation(summary = "Reject pending member registration")
    public ApiResponse<RegistrationResponse> reject(@PathVariable UUID userId,
            @Valid @RequestBody MemberRejectionRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(registrationService.reject(userId, request, actor.getUsername()),
                "Registration rejected", servletRequest.getRequestURI());
    }
}
