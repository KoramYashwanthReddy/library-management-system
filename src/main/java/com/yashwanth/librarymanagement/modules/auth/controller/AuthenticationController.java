package com.yashwanth.librarymanagement.modules.auth.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.dto.request.ChangePasswordRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.ForgotPasswordRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.LoginRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.LogoutRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.RefreshTokenRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.ResetPasswordRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.UpdateOwnProfileRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.VerifyPasswordResetOtpRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.response.AuthenticationResponse;
import com.yashwanth.librarymanagement.modules.auth.dto.response.LoginResponse;
import com.yashwanth.librarymanagement.modules.auth.dto.response.PasswordResetVerificationResponse;
import com.yashwanth.librarymanagement.modules.auth.dto.response.TokenResponse;
import com.yashwanth.librarymanagement.modules.auth.dto.response.UserResponse;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.auth.service.AuthenticationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/auth")
@Tag(name = "Authentication", description = "Stateless JWT authentication endpoints")
public class AuthenticationController {

    private final AuthenticationService authenticationService;
    private final ResponseBuilder responseBuilder;

    @PostMapping("/login")
    @Operation(summary = "Authenticate with username/email and password")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Login successful"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Invalid credentials",
                    content = @Content(examples = @ExampleObject(value = "{\"message\":\"Invalid username/email or password\"}")))
    })
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.login(request), "Login successful", servletRequest.getRequestURI());
    }

    @PostMapping("/logout")
    @Operation(summary = "Invalidate a refresh token", security = @SecurityRequirement(name = "bearer-jwt"))
    public ApiResponse<AuthenticationResponse> logout(@Valid @RequestBody LogoutRequest request, HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.logout(request), "Logout successful", servletRequest.getRequestURI());
    }

    @PostMapping("/refresh-token")
    @Operation(summary = "Rotate refresh token and issue a new access token")
    public ApiResponse<TokenResponse> refreshToken(@Valid @RequestBody RefreshTokenRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.refreshToken(request), "Token refreshed", servletRequest.getRequestURI());
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Generate a one-time password reset token")
    public ApiResponse<AuthenticationResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.forgotPassword(request), "Password reset requested",
                servletRequest.getRequestURI());
    }

    @PostMapping("/verify-password-reset-otp")
    @Operation(summary = "Verify the password reset OTP and issue a reset token")
    public ApiResponse<PasswordResetVerificationResponse> verifyPasswordResetOtp(
            @Valid @RequestBody VerifyPasswordResetOtpRequest request, HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.verifyPasswordResetOtp(request), "Password reset OTP verified",
                servletRequest.getRequestURI());
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password with a verified password reset token")
    public ApiResponse<AuthenticationResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.resetPassword(request), "Password reset successful",
                servletRequest.getRequestURI());
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change the authenticated user's password", security = @SecurityRequirement(name = "bearer-jwt"))
    public ApiResponse<AuthenticationResponse> changePassword(@Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal CustomUserDetails currentUser, HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.changePassword(request, currentUser), "Password changed",
                servletRequest.getRequestURI());
    }

    @GetMapping("/me")
    @Operation(summary = "Get the authenticated user's profile", security = @SecurityRequirement(name = "bearer-jwt"))
    public ApiResponse<UserResponse> me(@AuthenticationPrincipal CustomUserDetails currentUser,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.me(currentUser), servletRequest.getRequestURI());
    }

    @PutMapping("/me")
    @Operation(summary = "Update the authenticated user's profile", security = @SecurityRequirement(name = "bearer-jwt"))
    public ApiResponse<UserResponse> updateMe(@Valid @RequestBody UpdateOwnProfileRequest request,
            @AuthenticationPrincipal CustomUserDetails currentUser, HttpServletRequest servletRequest) {
        return responseBuilder.success(authenticationService.updateOwnProfile(request, currentUser),
                "Profile updated", servletRequest.getRequestURI());
    }
}
