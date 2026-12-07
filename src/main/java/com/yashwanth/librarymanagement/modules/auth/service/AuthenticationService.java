package com.yashwanth.librarymanagement.modules.auth.service;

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

public interface AuthenticationService {
    LoginResponse login(LoginRequest request);

    AuthenticationResponse logout(LogoutRequest request);

    TokenResponse refreshToken(RefreshTokenRequest request);

    AuthenticationResponse forgotPassword(ForgotPasswordRequest request);

    PasswordResetVerificationResponse verifyPasswordResetOtp(VerifyPasswordResetOtpRequest request);

    AuthenticationResponse resetPassword(ResetPasswordRequest request);

    AuthenticationResponse changePassword(ChangePasswordRequest request, CustomUserDetails currentUser);

    UserResponse me(CustomUserDetails currentUser);

    UserResponse updateOwnProfile(UpdateOwnProfileRequest request, CustomUserDetails currentUser);
}
