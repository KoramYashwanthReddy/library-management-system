package com.yashwanth.librarymanagement.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.modules.auth.dto.request.ChangePasswordRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.ForgotPasswordRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.LoginRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.LogoutRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.RefreshTokenRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.ResetPasswordRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.VerifyPasswordResetOtpRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.response.LoginResponse;
import com.yashwanth.librarymanagement.modules.auth.dto.response.PasswordResetVerificationResponse;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthRole;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.entity.PasswordResetToken;
import com.yashwanth.librarymanagement.modules.auth.exception.AccountLockedException;
import com.yashwanth.librarymanagement.modules.auth.exception.InvalidCredentialsException;
import com.yashwanth.librarymanagement.modules.auth.exception.PasswordPolicyException;
import com.yashwanth.librarymanagement.modules.auth.exception.TokenExpiredException;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.auth.repository.PasswordResetTokenRepository;
import com.yashwanth.librarymanagement.modules.auth.repository.RefreshTokenRepository;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.notification.email.NotificationEmailService;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
@ActiveProfiles("test")
class AuthenticationServiceImplTests {

    private static final String VALID_PASSWORD = "Stronger#Pass123";

    @Autowired
    private AuthenticationService authenticationService;

    @Autowired
    private AuthUserRepository userRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private NotificationEmailService notificationEmailService;

    @BeforeEach
    void setUp() {
        passwordResetTokenRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void loginReturnsJwtTokensAndUserDetails() {
        activeUser("reader", "reader@example.com", VALID_PASSWORD);

        LoginResponse response = authenticationService.login(new LoginRequest("reader", VALID_PASSWORD));

        assertThat(response.accessToken()).isNotBlank();
        assertThat(response.refreshToken()).isNotBlank();
        assertThat(response.user().username()).isEqualTo("reader");
        assertThat(response.roles()).containsExactly(AuthRole.MEMBER.name());
    }

    @Test
    void wrongPasswordIncrementsFailedAttempts() {
        AuthUser user = activeUser("wrong-password", "wrong@example.com", VALID_PASSWORD);

        assertThatThrownBy(() -> authenticationService.login(new LoginRequest("wrong-password", "Wrong#Pass123")))
                .isInstanceOf(InvalidCredentialsException.class);

        AuthUser updated = userRepository.findById(user.getId()).orElseThrow();
        assertThat(updated.getFailedLoginAttempts()).isEqualTo(1);
    }

    @Test
    void unknownUserReturnsGenericInvalidCredentials() {
        assertThatThrownBy(() -> authenticationService.login(new LoginRequest("missing@example.com", VALID_PASSWORD)))
                .isInstanceOf(InvalidCredentialsException.class);
    }

    @Test
    void lockedUserCannotLogin() {
        AuthUser user = activeUser("locked", "locked@example.com", VALID_PASSWORD);
        user.setAccountNonLocked(false);
        user.setLockedAt(java.time.Instant.now());
        userRepository.save(user);

        assertThatThrownBy(() -> authenticationService.login(new LoginRequest("locked", VALID_PASSWORD)))
                .isInstanceOf(AccountLockedException.class);
    }

    @Test
    void disabledUserCannotLogin() {
        AuthUser user = activeUser("disabled", "disabled@example.com", VALID_PASSWORD);
        user.setEnabled(false);
        userRepository.save(user);

        assertThatThrownBy(() -> authenticationService.login(new LoginRequest("disabled", VALID_PASSWORD)))
                .isInstanceOf(InvalidCredentialsException.class);
    }

    @Test
    void verifiedSelfRegisteredPendingMemberIsActivatedOnLogin() {
        AuthUser user = userRepository.save(AuthUser.builder()
                .username("verified-pending@example.com")
                .email("verified-pending@example.com")
                .password(passwordEncoder.encode(VALID_PASSWORD))
                .role(AuthRole.MEMBER)
                .status(UserStatus.PENDING_ACTIVATION)
                .enabled(false)
                .accountNonLocked(false)
                .credentialsNonExpired(false)
                .accountNonExpired(false)
                .emailVerified(true)
                .createdBy("self-registration")
                .updatedBy("self-registration")
                .build());

        LoginResponse response = authenticationService.login(new LoginRequest("verified-pending@example.com", VALID_PASSWORD));

        AuthUser updated = userRepository.findById(user.getId()).orElseThrow();
        assertThat(response.accessToken()).isNotBlank();
        assertThat(updated.getStatus()).isEqualTo(UserStatus.ACTIVE);
        assertThat(updated.isEnabled()).isTrue();
        assertThat(updated.isAccountNonLocked()).isTrue();
        assertThat(updated.isCredentialsNonExpired()).isTrue();
        assertThat(updated.isAccountNonExpired()).isTrue();
    }

    @Test
    void refreshTokenRotatesToken() {
        activeUser("refresh", "refresh@example.com", VALID_PASSWORD);
        LoginResponse login = authenticationService.login(new LoginRequest("refresh", VALID_PASSWORD));

        var refreshed = authenticationService.refreshToken(new RefreshTokenRequest(login.refreshToken()));

        assertThat(refreshed.accessToken()).isNotBlank();
        assertThat(refreshed.refreshToken()).isNotEqualTo(login.refreshToken());
    }

    @Test
    void logoutRevokesRefreshToken() {
        activeUser("logout", "logout@example.com", VALID_PASSWORD);
        LoginResponse login = authenticationService.login(new LoginRequest("logout", VALID_PASSWORD));

        authenticationService.logout(new LogoutRequest(login.refreshToken()));

        assertThatThrownBy(() -> authenticationService.refreshToken(new RefreshTokenRequest(login.refreshToken())))
                .isInstanceOf(TokenExpiredException.class)
                .hasMessageContaining("expired or revoked");
    }

    @Test
    void forgotPasswordCreatesSingleUseResetToken() {
        activeUser("forgot", "forgot@example.com", VALID_PASSWORD);

        authenticationService.forgotPassword(new ForgotPasswordRequest("forgot@example.com"));

        assertThat(passwordResetTokenRepository.findAll()).hasSize(1);
        assertThat(passwordResetTokenRepository.findAll().get(0).getOtpHash()).isNotBlank();
    }

    @Test
    void resetPasswordRejectsWeakPasswords() {
        activeUser("weak-reset", "weak-reset@example.com", VALID_PASSWORD);
        authenticationService.forgotPassword(new ForgotPasswordRequest("weak-reset@example.com"));

        String otp = capturedResetOtp();
        PasswordResetVerificationResponse verification = authenticationService.verifyPasswordResetOtp(
                new VerifyPasswordResetOtpRequest("weak-reset@example.com", otp));

        assertThatThrownBy(() -> authenticationService.resetPassword(
                new ResetPasswordRequest(verification.resetToken(), "password", "password")))
                .isInstanceOf(PasswordPolicyException.class);
    }

    @Test
    void verifyOtpReturnsResetTokenAndResetPasswordConsumesItOnce() {
        AuthUser user = activeUser("otp-reset", "otp-reset@example.com", VALID_PASSWORD);
        authenticationService.forgotPassword(new ForgotPasswordRequest("otp-reset@example.com"));

        PasswordResetVerificationResponse verification = authenticationService.verifyPasswordResetOtp(
                new VerifyPasswordResetOtpRequest("otp-reset@example.com", capturedResetOtp()));
        authenticationService.resetPassword(
                new ResetPasswordRequest(verification.resetToken(), "Newer#Pass123", "Newer#Pass123"));

        AuthUser updated = userRepository.findById(user.getId()).orElseThrow();
        assertThat(passwordEncoder.matches("Newer#Pass123", updated.getPassword())).isTrue();
        assertThatThrownBy(() -> authenticationService.resetPassword(
                new ResetPasswordRequest(verification.resetToken(), "Another#Pass123", "Another#Pass123")))
                .isInstanceOf(TokenExpiredException.class);
    }

    @Test
    void verifyOtpRejectsInvalidCode() {
        activeUser("bad-otp", "bad-otp@example.com", VALID_PASSWORD);
        authenticationService.forgotPassword(new ForgotPasswordRequest("bad-otp@example.com"));

        assertThatThrownBy(() -> authenticationService.verifyPasswordResetOtp(
                new VerifyPasswordResetOtpRequest("bad-otp@example.com", "000000")))
                .hasMessageContaining("invalid");
    }

    @Test
    void changePasswordRequiresCurrentPassword() {
        AuthUser user = activeUser("change", "change@example.com", VALID_PASSWORD);

        assertThatThrownBy(() -> authenticationService.changePassword(
                new ChangePasswordRequest("Wrong#Pass123", "Newer#Pass123", "Newer#Pass123"),
                new CustomUserDetails(user)))
                .isInstanceOf(InvalidCredentialsException.class);
    }

    private AuthUser activeUser(String username, String email, String password) {
        return userRepository.save(AuthUser.builder()
                .username(username)
                .email(email)
                .password(passwordEncoder.encode(password))
                .role(AuthRole.MEMBER)
                .status(UserStatus.ACTIVE)
                .enabled(true)
                .accountNonLocked(true)
                .credentialsNonExpired(true)
                .accountNonExpired(true)
                .createdBy("test")
                .updatedBy("test")
                .build());
    }

    @SuppressWarnings("unchecked")
    private String capturedResetOtp() {
        ArgumentCaptor<Map<String, Object>> variablesCaptor = ArgumentCaptor.forClass(Map.class);
        org.mockito.Mockito.verify(notificationEmailService, org.mockito.Mockito.atLeastOnce())
                .sendPasswordResetOtp(org.mockito.ArgumentMatchers.anyString(), variablesCaptor.capture());
        return variablesCaptor.getAllValues().get(variablesCaptor.getAllValues().size() - 1).get("otp").toString();
    }
}
