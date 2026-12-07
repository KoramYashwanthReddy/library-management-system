package com.yashwanth.librarymanagement.modules.auth.service.impl;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;
import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberApprovalRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberRegistrationRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberRejectionRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.RequestRegistrationOtpRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.VerifyRegistrationOtpRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.response.RegistrationOtpVerificationResponse;
import com.yashwanth.librarymanagement.modules.auth.dto.response.RegistrationResponse;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthRole;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.entity.RegistrationOtp;
import com.yashwanth.librarymanagement.modules.auth.exception.InvalidTokenException;
import com.yashwanth.librarymanagement.modules.auth.exception.TokenExpiredException;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.auth.repository.RegistrationOtpRepository;
import com.yashwanth.librarymanagement.modules.auth.service.MemberRegistrationService;
import com.yashwanth.librarymanagement.modules.auth.util.SecureTokenUtil;
import com.yashwanth.librarymanagement.modules.auth.validator.PasswordPolicyValidator;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.repository.LibraryBranchRepository;
import com.yashwanth.librarymanagement.modules.iam.entity.Role;
import com.yashwanth.librarymanagement.modules.iam.exception.DuplicateUserException;
import com.yashwanth.librarymanagement.modules.iam.exception.IamPolicyViolationException;
import com.yashwanth.librarymanagement.modules.iam.exception.RoleNotFoundException;
import com.yashwanth.librarymanagement.modules.iam.repository.RoleRepository;
import com.yashwanth.librarymanagement.modules.notification.email.NotificationEmailService;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberRegistrationServiceImpl implements MemberRegistrationService {
    private static final int REGISTRATION_OTP_LENGTH = 6;
    private static final int MAX_REGISTRATION_OTP_ATTEMPTS = 5;
    private static final Duration REGISTRATION_OTP_TTL = Duration.ofMinutes(30);

    private final AuthUserRepository userRepository;
    private final RegistrationOtpRepository registrationOtpRepository;
    private final RoleRepository roleRepository;
    private final LibraryBranchRepository branchRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordPolicyValidator passwordPolicyValidator;
    private final NotificationEmailService notificationEmailService;
    private final Clock clock;

    @Override
    @Transactional
    public RegistrationResponse requestOtp(RequestRegistrationOtpRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new DuplicateUserException("Email is already registered");
        }
        String email = request.email().trim().toLowerCase();
        Instant now = clock.instant();
        registrationOtpRepository.findByEmailIgnoreCaseAndUsedAtIsNullAndExpiresAtAfter(email, now)
                .forEach(existingOtp -> existingOtp.setUsedAt(now));

        String otp = SecureTokenUtil.numericOtp(REGISTRATION_OTP_LENGTH);
        registrationOtpRepository.save(RegistrationOtp.builder()
                .email(email)
                .fullName(request.fullName().trim())
                .otpHash(SecureTokenUtil.sha256(otp))
                .expiresAt(now.plus(REGISTRATION_OTP_TTL))
                .build());
        notificationEmailService.sendRegistrationOtp(email, registrationOtpVariables(request.fullName(), otp));
        log.info("Registration OTP generated email={}", email);
        return new RegistrationResponse(null, email, email, UserStatus.PENDING_ACTIVATION, "Registration OTP sent");
    }

    @Override
    @Transactional
    public RegistrationOtpVerificationResponse verifyOtp(VerifyRegistrationOtpRequest request) {
        String email = request.email().trim().toLowerCase();
        Instant now = clock.instant();
        RegistrationOtp registrationOtp = registrationOtpRepository.findByEmailIgnoreCaseAndUsedAtIsNullAndExpiresAtAfter(email, now)
                .stream()
                .filter(candidate -> candidate.getVerifiedAt() == null)
                .max((left, right) -> left.getCreatedAt().compareTo(right.getCreatedAt()))
                .orElseThrow(() -> new InvalidTokenException("Registration OTP is invalid"));
        if (registrationOtp.getAttempts() >= MAX_REGISTRATION_OTP_ATTEMPTS) {
            registrationOtp.setUsedAt(now);
            registrationOtpRepository.save(registrationOtp);
            throw new TokenExpiredException("Registration OTP attempts exceeded");
        }
        registrationOtp.setAttempts(registrationOtp.getAttempts() + 1);
        if (!SecureTokenUtil.sha256(request.otp()).equals(registrationOtp.getOtpHash())) {
            registrationOtpRepository.save(registrationOtp);
            throw new InvalidTokenException("Registration OTP is invalid");
        }

        String registrationToken = SecureTokenUtil.opaqueToken();
        registrationOtp.setVerifiedAt(now);
        registrationOtp.setVerifiedTokenHash(SecureTokenUtil.sha256(registrationToken));
        registrationOtpRepository.save(registrationOtp);
        log.info("Registration OTP verified email={}", email);
        return new RegistrationOtpVerificationResponse(registrationToken, registrationOtp.getExpiresAt());
    }

    @Override
    @Transactional
    public RegistrationResponse register(MemberRegistrationRequest request) {
        Instant now = clock.instant();
        RegistrationOtp registrationOtp = registrationOtpRepository.findByVerifiedTokenHash(
                        SecureTokenUtil.sha256(request.registrationToken()))
                .orElseThrow(() -> new InvalidTokenException("Registration verification token is invalid"));
        if (registrationOtp.getUsedAt() != null || registrationOtp.getVerifiedAt() == null
                || registrationOtp.getExpiresAt().isBefore(now)
                || !registrationOtp.getEmail().equalsIgnoreCase(request.email())) {
            throw new TokenExpiredException("Registration verification token is expired");
        }
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new DuplicateUserException("Email is already registered");
        }
        String username = request.email().trim().toLowerCase();
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new DuplicateUserException("Username is already registered");
        }
        passwordPolicyValidator.validate(request.password(), request.confirmPassword());
        Role memberRole = roleRepository.findByCodeIgnoreCaseAndDeletedFalse("MEMBER").orElseThrow(RoleNotFoundException::new);
        Set<Role> roles = new LinkedHashSet<>();
        roles.add(memberRole);

        AuthUser user = AuthUser.builder()
                .employeeMemberId(request.rollNumber())
                .rollNumber(request.rollNumber())
                .username(username)
                .fullName(request.fullName())
                .email(request.email())
                .phone(request.phone())
                .department(request.department())
                .course(request.course())
                .academicYear(request.year())
                .semester(request.semester())
                .gender(request.gender())
                .dateOfBirth(request.dateOfBirth())
                .password(passwordEncoder.encode(request.password()))
                .role(AuthRole.MEMBER)
                .roles(roles)
                .branches(resolveHomeBranch(request.homeBranchId()))
                .status(UserStatus.PENDING_APPROVAL)
                .enabled(false)
                .accountNonLocked(true)
                .accountNonExpired(true)
                .credentialsNonExpired(true)
                .emailVerified(true)
                .profileCompletionRequired(false)
                .createdBy("self-registration")
                .updatedBy("self-registration")
                .build();
        userRepository.save(user);
        registrationOtp.setUsedAt(now);
        registrationOtpRepository.save(registrationOtp);
        log.info("Member registration completed userId={} email={}", user.getId(), user.getEmail());
        return new RegistrationResponse(user.getId(), user.getUsername(), user.getEmail(), user.getStatus(),
                "Registration submitted for Library Admin approval");
    }

    @Override
    @Transactional
    public RegistrationResponse approve(java.util.UUID userId, MemberApprovalRequest request, String actor) {
        AuthUser user = pendingMember(userId);
        user.setStatus(UserStatus.ACTIVE);
        user.setEnabled(true);
        user.setEmailVerified(true);
        user.setUpdatedBy(actor);
        userRepository.save(user);
        log.info("Member registration approved userId={} actor={}", userId, actor);
        return new RegistrationResponse(user.getId(), user.getUsername(), user.getEmail(), user.getStatus(),
                "Registration approved");
    }

    @Override
    @Transactional
    public RegistrationResponse reject(java.util.UUID userId, MemberRejectionRequest request, String actor) {
        AuthUser user = pendingMember(userId);
        user.setStatus(UserStatus.SUSPENDED);
        user.setEnabled(false);
        user.setRejectionReason(request.reason());
        user.setUpdatedBy(actor);
        userRepository.save(user);
        log.info("Member registration rejected userId={} actor={}", userId, actor);
        return new RegistrationResponse(user.getId(), user.getUsername(), user.getEmail(), user.getStatus(),
                "Registration rejected");
    }

    private AuthUser pendingMember(java.util.UUID userId) {
        AuthUser user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Pending member registration was not found"));
        if (user.getRole() != AuthRole.MEMBER
                || (user.getStatus() != UserStatus.PENDING_APPROVAL && user.getStatus() != UserStatus.PENDING_ACTIVATION)) {
            throw new IamPolicyViolationException("Only pending member registrations can be reviewed");
        }
        return user;
    }

    private Set<LibraryBranch> resolveHomeBranch(java.util.UUID branchId) {
        Set<LibraryBranch> branches = new LinkedHashSet<>();
        if (branchId != null) {
            branches.add(branchRepository.findById(branchId)
                    .filter(branch -> !branch.isDeleted())
                    .orElseThrow(() -> new ResourceNotFoundException("Home branch was not found")));
        }
        return branches;
    }

    private Map<String, Object> registrationOtpVariables(String fullName, String otp) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("recipientName", fullName == null || fullName.isBlank() ? "Member" : fullName.trim());
        variables.put("otp", otp);
        variables.put("expiryTime", REGISTRATION_OTP_TTL.toMinutes() + " minutes");
        return variables;
    }
}
