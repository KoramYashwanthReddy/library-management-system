package com.yashwanth.librarymanagement.modules.auth.service.impl;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;
import com.yashwanth.librarymanagement.modules.auth.config.AuthenticationProperties;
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
import com.yashwanth.librarymanagement.modules.auth.entity.AuthRole;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.entity.PasswordResetToken;
import com.yashwanth.librarymanagement.modules.auth.entity.RefreshToken;
import com.yashwanth.librarymanagement.modules.auth.exception.AccountLockedException;
import com.yashwanth.librarymanagement.modules.auth.exception.InvalidCredentialsException;
import com.yashwanth.librarymanagement.modules.auth.exception.InvalidTokenException;
import com.yashwanth.librarymanagement.modules.auth.exception.TokenExpiredException;
import com.yashwanth.librarymanagement.modules.auth.mapper.AuthUserMapper;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.auth.repository.PasswordResetTokenRepository;
import com.yashwanth.librarymanagement.modules.auth.repository.RefreshTokenRepository;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.auth.security.JwtService;
import com.yashwanth.librarymanagement.modules.auth.util.SecureTokenUtil;
import com.yashwanth.librarymanagement.modules.auth.validator.PasswordPolicyValidator;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.notification.email.NotificationEmailService;
import java.time.Clock;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthenticationServiceImpl implements com.yashwanth.librarymanagement.modules.auth.service.AuthenticationService {

    private static final String GENERIC_RESET_MESSAGE = "If the email is registered, password reset instructions will be sent";
    private static final int PASSWORD_RESET_OTP_LENGTH = 6;
    private static final int MAX_PASSWORD_RESET_OTP_ATTEMPTS = 5;

    private final AuthUserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthUserMapper userMapper;
    private final PasswordPolicyValidator passwordPolicyValidator;
    private final AuthenticationProperties properties;
    private final Clock clock;
    private final ApplicationEventPublisher eventPublisher;
    private final NotificationEmailService notificationEmailService;

    @Override
    @Transactional(noRollbackFor = InvalidCredentialsException.class)
    public LoginResponse login(LoginRequest request) {
        AuthUser user = userRepository.findByUsernameIgnoreCase(request.usernameOrEmail())
                .or(() -> userRepository.findByEmailIgnoreCase(request.usernameOrEmail()))
                .orElseThrow(InvalidCredentialsException::new);

        unlockIfEligible(user);
        activateVerifiedSelfRegisteredMember(user);
        validateLoginAllowed(user);

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            registerFailedLogin(user);
            log.warn("Failed login for principal {}", request.usernameOrEmail());
            publishAuthAudit(AuditEventType.FAILED_LOGIN, "FAILED_LOGIN", user, AuditSeverity.HIGH,
                    "Failed authentication attempt");
            throw new InvalidCredentialsException();
        }

        user.setFailedLoginAttempts(0);
        user.setLockedAt(null);
        user.setLastLogin(clock.instant());
        userRepository.save(user);

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String accessToken = jwtService.generateAccessToken(userDetails);
        String refreshToken = createRefreshToken(user);
        UserResponse userResponse = userMapper.toResponse(user);
        log.info("Successful login for user {}", user.getId());
        publishAuthAudit(AuditEventType.LOGIN, "LOGIN", user, AuditSeverity.INFO, "Successful authentication");
        return new LoginResponse(accessToken, refreshToken, "Bearer", jwtService.accessTokenExpiresAt(), userResponse,
                List.of(user.getRole().name()), List.of());
    }

    @Override
    @Transactional
    public AuthenticationResponse logout(LogoutRequest request) {
        String tokenHash = SecureTokenUtil.sha256(request.refreshToken());
        refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
            token.setRevokedAt(clock.instant());
            refreshTokenRepository.save(token);
            log.info("Logout completed for user {}", token.getUser().getId());
            publishAuthAudit(AuditEventType.LOGOUT, "LOGOUT", token.getUser(), AuditSeverity.INFO, "User logout completed");
        });
        return new AuthenticationResponse("Logout completed");
    }

    @Override
    @Transactional
    public TokenResponse refreshToken(RefreshTokenRequest request) {
        Instant now = clock.instant();
        RefreshToken storedToken = refreshTokenRepository.findByTokenHash(SecureTokenUtil.sha256(request.refreshToken()))
                .orElseThrow(() -> new InvalidTokenException("Refresh token is invalid"));
        if (!storedToken.activeAt(now)) {
            throw new TokenExpiredException("Refresh token is expired or revoked");
        }
        storedToken.setUsedAt(now);
        storedToken.setRevokedAt(now);
        refreshTokenRepository.save(storedToken);

        AuthUser user = storedToken.getUser();
        validateLoginAllowed(user);
        String accessToken = jwtService.generateAccessToken(new CustomUserDetails(user));
        String rotatedRefreshToken = createRefreshToken(user);
        log.info("Refresh token rotated for user {}", user.getId());
        return new TokenResponse(accessToken, rotatedRefreshToken, "Bearer", jwtService.accessTokenExpiresAt());
    }

    @Override
    @Transactional
    public AuthenticationResponse forgotPassword(ForgotPasswordRequest request) {
        userRepository.findByEmailIgnoreCase(request.email()).ifPresent(user -> {
            Instant now = clock.instant();
            passwordResetTokenRepository.findByUserIdAndUsedAtIsNullAndExpiresAtAfter(user.getId(), now)
                    .forEach(existingToken -> existingToken.setUsedAt(now));
            String otp = SecureTokenUtil.numericOtp(PASSWORD_RESET_OTP_LENGTH);
            passwordResetTokenRepository.save(PasswordResetToken.builder()
                    .user(user)
                    .tokenHash(SecureTokenUtil.sha256(SecureTokenUtil.opaqueToken()))
                    .otpHash(SecureTokenUtil.sha256(otp))
                    .expiresAt(now.plus(properties.passwordReset().tokenTtl()))
                    .build());
            notificationEmailService.sendPasswordResetOtp(user.getEmail(), passwordResetVariables(user, otp));
            log.info("Password reset OTP generated for user {}", user.getId());
        });
        return new AuthenticationResponse(GENERIC_RESET_MESSAGE);
    }

    @Override
    @Transactional
    public PasswordResetVerificationResponse verifyPasswordResetOtp(VerifyPasswordResetOtpRequest request) {
        AuthUser user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new InvalidTokenException("Password reset OTP is invalid"));
        Instant now = clock.instant();
        PasswordResetToken token = passwordResetTokenRepository.findByUserIdAndUsedAtIsNullAndExpiresAtAfter(user.getId(), now)
                .stream()
                .filter(candidate -> candidate.getVerifiedAt() == null)
                .max((left, right) -> left.getCreatedAt().compareTo(right.getCreatedAt()))
                .orElseThrow(() -> new InvalidTokenException("Password reset OTP is invalid"));

        if (token.getAttempts() >= MAX_PASSWORD_RESET_OTP_ATTEMPTS) {
            token.setUsedAt(now);
            passwordResetTokenRepository.save(token);
            throw new TokenExpiredException("Password reset OTP attempts exceeded");
        }
        token.setAttempts(token.getAttempts() + 1);
        if (!SecureTokenUtil.sha256(request.otp()).equals(token.getOtpHash())) {
            passwordResetTokenRepository.save(token);
            throw new InvalidTokenException("Password reset OTP is invalid");
        }

        String resetToken = SecureTokenUtil.opaqueToken();
        token.setVerifiedAt(now);
        token.setVerifiedTokenHash(SecureTokenUtil.sha256(resetToken));
        passwordResetTokenRepository.save(token);
        log.info("Password reset OTP verified for user {}", user.getId());
        return new PasswordResetVerificationResponse(resetToken, token.getExpiresAt());
    }

    @Override
    @Transactional
    public AuthenticationResponse resetPassword(ResetPasswordRequest request) {
        passwordPolicyValidator.validate(request.newPassword(), request.confirmPassword());
        PasswordResetToken token = passwordResetTokenRepository.findByVerifiedTokenHash(SecureTokenUtil.sha256(request.resetToken()))
                .orElseThrow(() -> new InvalidTokenException("Password reset token is invalid"));
        Instant now = clock.instant();
        if (token.getUsedAt() != null || token.getVerifiedAt() == null || token.getExpiresAt().isBefore(now)) {
            throw new TokenExpiredException("Password reset token is expired");
        }
        AuthUser user = token.getUser();
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setPasswordChangedAt(now);
        user.setPasswordChangeRequired(false);
        user.setCredentialsNonExpired(true);
        if (user.getStatus() == UserStatus.PASSWORD_EXPIRED) {
            user.setStatus(UserStatus.ACTIVE);
        }
        user.setUpdatedBy("password-reset");
        token.setUsedAt(now);
        userRepository.save(user);
        passwordResetTokenRepository.save(token);
        refreshTokenRepository.revokeActiveTokensForUser(user.getId(), now);
        log.info("Password reset completed for user {}", user.getId());
        publishAuthAudit(AuditEventType.PASSWORD_CHANGED, "PASSWORD_RESET", user, AuditSeverity.MEDIUM,
                "Password reset completed");
        return new AuthenticationResponse("Password has been reset");
    }

    private Map<String, Object> passwordResetVariables(AuthUser user, String otp) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("recipientName", user.getFullName() == null || user.getFullName().isBlank() ? user.getUsername() : user.getFullName());
        variables.put("otp", otp);
        variables.put("expiryTime", properties.passwordReset().tokenTtl().toMinutes() + " minutes");
        return variables;
    }

    @Override
    @Transactional
    public AuthenticationResponse changePassword(ChangePasswordRequest request, CustomUserDetails currentUser) {
        AuthUser user = userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user was not found"));
        if (!passwordEncoder.matches(request.oldPassword(), user.getPassword())) {
            throw new InvalidCredentialsException();
        }
        passwordPolicyValidator.validate(request.newPassword(), request.confirmPassword());
        Instant now = clock.instant();
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setPasswordChangedAt(now);
        user.setPasswordChangeRequired(false);
        user.setCredentialsNonExpired(true);
        if (user.getStatus() == UserStatus.PASSWORD_EXPIRED) {
            user.setStatus(UserStatus.ACTIVE);
        }
        user.setUpdatedBy(user.getUsername());
        userRepository.save(user);
        refreshTokenRepository.revokeActiveTokensForUser(user.getId(), now);
        log.info("Password changed for user {}", user.getId());
        publishAuthAudit(AuditEventType.PASSWORD_CHANGED, "PASSWORD_CHANGED", user, AuditSeverity.MEDIUM,
                "Password changed by authenticated user");
        return new AuthenticationResponse("Password changed successfully");
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse me(CustomUserDetails currentUser) {
        AuthUser user = userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user was not found"));
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse updateOwnProfile(UpdateOwnProfileRequest request, CustomUserDetails currentUser) {
        AuthUser user = userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user was not found"));
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPhone(blankToNull(request.phone()));
        user.setGender(request.gender());
        user.setProfilePictureUrl(blankToNull(request.profilePictureUrl()));
        user.setProfileCompletionRequired(false);
        user.setUpdatedBy(user.getUsername());
        return userMapper.toResponse(userRepository.save(user));
    }

    private String createRefreshToken(AuthUser user) {
        String rawToken = SecureTokenUtil.opaqueToken();
        refreshTokenRepository.save(RefreshToken.builder()
                .user(user)
                .tokenHash(SecureTokenUtil.sha256(rawToken))
                .expiresAt(clock.instant().plus(properties.jwt().refreshTokenTtl()))
                .build());
        return rawToken;
    }

    private void validateLoginAllowed(AuthUser user) {
        if (!user.isEnabled() || (user.getStatus() != UserStatus.ACTIVE && user.getStatus() != UserStatus.PASSWORD_EXPIRED)) {
            throw new InvalidCredentialsException();
        }
        if (!user.isAccountNonLocked()) {
            throw new AccountLockedException("Account is temporarily locked");
        }
        if (!user.isAccountNonExpired() || (!user.isCredentialsNonExpired() && !user.isPasswordChangeRequired())) {
            throw new InvalidCredentialsException();
        }
    }

    private void activateVerifiedSelfRegisteredMember(AuthUser user) {
        if (user.getRole() != AuthRole.MEMBER
                || !user.isEmailVerified()
                || user.getStatus() != UserStatus.PENDING_ACTIVATION
                || !"self-registration".equalsIgnoreCase(user.getCreatedBy())) {
            return;
        }
        user.setStatus(UserStatus.ACTIVE);
        user.setEnabled(true);
        user.setAccountNonLocked(true);
        user.setAccountNonExpired(true);
        user.setCredentialsNonExpired(true);
        user.setUpdatedBy("self-registration");
        userRepository.save(user);
        log.info("Activated verified self-registered member user {}", user.getId());
    }

    private void registerFailedLogin(AuthUser user) {
        int attempts = user.getFailedLoginAttempts() + 1;
        user.setFailedLoginAttempts(attempts);
        if (attempts >= properties.login().maxFailedAttempts()) {
            user.setAccountNonLocked(false);
            user.setLockedAt(clock.instant());
        }
        userRepository.save(user);
    }

    private void unlockIfEligible(AuthUser user) {
        if (user.isAccountNonLocked() || user.getLockedAt() == null) {
            return;
        }
        if (user.getLockedAt().plus(properties.login().lockDuration()).isBefore(clock.instant())) {
            user.setAccountNonLocked(true);
            user.setFailedLoginAttempts(0);
            user.setLockedAt(null);
            userRepository.save(user);
        }
    }

    private void publishAuthAudit(AuditEventType eventType, String action, AuthUser user, AuditSeverity severity, String remarks) {
        eventPublisher.publishEvent(AuditEvent.builder()
                .eventType(eventType)
                .action(action)
                .moduleName("AUTHENTICATION")
                .entityName("AuthUser")
                .entityId(user.getId().toString())
                .performedBy(user.getUsername())
                .userId(user.getId())
                .username(user.getUsername())
                .role(user.getRole().name())
                .severity(severity)
                .remarks(remarks)
                .build());
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
