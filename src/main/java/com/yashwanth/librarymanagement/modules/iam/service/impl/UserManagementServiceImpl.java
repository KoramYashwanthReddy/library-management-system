package com.yashwanth.librarymanagement.modules.iam.service.impl;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthRole;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.auth.repository.RefreshTokenRepository;
import com.yashwanth.librarymanagement.modules.auth.validator.PasswordPolicyValidator;
import com.yashwanth.librarymanagement.modules.branch.entity.BranchStatus;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
import com.yashwanth.librarymanagement.modules.branch.repository.LibraryBranchRepository;
import com.yashwanth.librarymanagement.modules.iam.dto.request.CreateUserRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.ResetUserPasswordRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdateUserRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.PagedUserResponse;
import com.yashwanth.librarymanagement.modules.iam.dto.response.UserResponse;
import com.yashwanth.librarymanagement.modules.iam.entity.Role;
import com.yashwanth.librarymanagement.modules.iam.exception.RoleNotFoundException;
import com.yashwanth.librarymanagement.modules.iam.exception.IamPolicyViolationException;
import com.yashwanth.librarymanagement.modules.iam.exception.UserAlreadyActiveException;
import com.yashwanth.librarymanagement.modules.iam.exception.UserAlreadyInactiveException;
import com.yashwanth.librarymanagement.modules.iam.exception.UserAlreadyLockedException;
import com.yashwanth.librarymanagement.modules.iam.exception.UserNotFoundException;
import com.yashwanth.librarymanagement.modules.iam.mapper.IamMapper;
import com.yashwanth.librarymanagement.modules.iam.repository.RoleRepository;
import com.yashwanth.librarymanagement.modules.iam.service.UserManagementService;
import com.yashwanth.librarymanagement.modules.iam.specification.UserSpecifications;
import com.yashwanth.librarymanagement.modules.iam.validator.IamValidator;
import java.time.Clock;
import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserManagementServiceImpl implements UserManagementService {
    private final AuthUserRepository userRepository;
    private final RoleRepository roleRepository;
    private final LibraryBranchRepository branchRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordPolicyValidator passwordPolicyValidator;
    private final IamMapper mapper;
    private final IamValidator validator;
    private final Clock clock;

    @Override
    @Transactional
    public UserResponse create(CreateUserRequest request, String actor) {
        validator.uniqueUser(request.username(), request.email(), request.employeeMemberId());
        passwordPolicyValidator.validate(request.password(), request.password());
        Set<Role> roles = resolveRoles(request.roleIds());
        Set<LibraryBranch> branches = resolveBranches(request.branchIds());
        enforceCreationPolicy(roles);
        AuthUser user = AuthUser.builder()
                .employeeMemberId(request.employeeMemberId())
                .username(request.username())
                .fullName(request.fullName())
                .email(request.email())
                .phone(request.phone())
                .gender(request.gender())
                .profilePictureUrl(request.profilePictureUrl())
                .password(passwordEncoder.encode(request.password()))
                .role(primaryRole(roles))
                .roles(roles)
                .branches(branches)
                .status(UserStatus.ACTIVE)
                .enabled(true)
                .accountNonLocked(true)
                .accountNonExpired(true)
                .credentialsNonExpired(true)
                .passwordChangeRequired(true)
                .profileCompletionRequired(true)
                .emailVerified(true)
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        userRepository.save(user);
        log.info("User created id={} actor={}", user.getId(), actor);
        return mapper.toUserResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedUserResponse search(String query, UserStatus status, Pageable pageable) {
        var page = userRepository.findAll(UserSpecifications.search(query, status), pageable).map(mapper::toUserResponse);
        return new PagedUserResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse get(UUID id) {
        return mapper.toUserResponse(findUser(id));
    }

    @Override
    @Transactional
    public UserResponse update(UUID id, UpdateUserRequest request, String actor) {
        AuthUser user = findUser(id);
        validator.uniqueUserForUpdate(id, request.email(), request.employeeMemberId());
        user.setEmployeeMemberId(request.employeeMemberId());
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPhone(request.phone());
        user.setGender(request.gender());
        user.setProfilePictureUrl(request.profilePictureUrl());
        user.setUpdatedBy(actor);
        log.info("User updated id={} actor={}", id, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        AuthUser user = findUser(id);
        protectSuperAdmin(user, "Super administrators cannot be deleted from staff user management");
        user.setStatus(UserStatus.DEACTIVATED);
        user.setEnabled(false);
        user.setUpdatedBy(actor);
        userRepository.save(user);
        refreshTokenRepository.revokeActiveTokensForUser(id, clock.instant());
        log.info("User soft-deleted id={} actor={}", id, actor);
    }

    @Override
    @Transactional
    public UserResponse activate(UUID id, String actor) {
        AuthUser user = findExistingUser(id);
        if (user.getStatus() == UserStatus.ACTIVE && user.isEnabled()) {
            throw new UserAlreadyActiveException();
        }
        user.setStatus(UserStatus.ACTIVE);
        user.setEnabled(true);
        user.setUpdatedBy(actor);
        log.info("User activated id={} actor={}", id, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse deactivate(UUID id, String actor) {
        AuthUser user = findUser(id);
        protectSuperAdmin(user, "Super administrators cannot be deactivated from staff user management");
        if (user.getStatus() == UserStatus.DEACTIVATED && !user.isEnabled()) {
            throw new UserAlreadyInactiveException();
        }
        user.setStatus(UserStatus.DEACTIVATED);
        user.setEnabled(false);
        user.setUpdatedBy(actor);
        refreshTokenRepository.revokeActiveTokensForUser(id, clock.instant());
        log.info("User deactivated id={} actor={}", id, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse lock(UUID id, String actor) {
        AuthUser user = findUser(id);
        protectSuperAdmin(user, "Super administrators cannot be locked from staff user management");
        if (!user.isAccountNonLocked()) {
            throw new UserAlreadyLockedException();
        }
        user.setAccountNonLocked(false);
        user.setLockedAt(clock.instant());
        user.setUpdatedBy(actor);
        refreshTokenRepository.revokeActiveTokensForUser(id, clock.instant());
        log.info("User locked id={} actor={}", id, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse unlock(UUID id, String actor) {
        AuthUser user = findUser(id);
        user.setAccountNonLocked(true);
        user.setFailedLoginAttempts(0);
        user.setLockedAt(null);
        user.setUpdatedBy(actor);
        log.info("User unlocked id={} actor={}", id, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse resetPassword(UUID id, ResetUserPasswordRequest request, String actor) {
        passwordPolicyValidator.validate(request.newPassword(), request.confirmPassword());
        AuthUser user = findUser(id);
        Instant now = clock.instant();
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setPasswordChangedAt(now);
        user.setPasswordChangeRequired(true);
        user.setCredentialsNonExpired(false);
        user.setStatus(UserStatus.PASSWORD_EXPIRED);
        user.setUpdatedBy(actor);
        refreshTokenRepository.revokeActiveTokensForUser(id, now);
        log.info("User password reset id={} actor={}", id, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse assignRole(UUID userId, UUID roleId, String actor) {
        AuthUser user = findUser(userId);
        Role role = findRole(roleId);
        if (!role.isEnabled()) {
            throw new IamPolicyViolationException("Disabled roles cannot be assigned");
        }
        user.getRoles().add(role);
        user.setRole(primaryRole(user.getRoles()));
        user.setUpdatedBy(actor);
        log.info("Role assigned userId={} roleId={} actor={}", userId, roleId, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse assignBranch(UUID userId, UUID branchId, String actor) {
        AuthUser user = findUser(userId);
        LibraryBranch branch = findBranch(branchId);
        user.getBranches().add(branch);
        user.setUpdatedBy(actor);
        log.info("Branch assigned userId={} branchId={} actor={}", userId, branchId, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse removeBranch(UUID userId, UUID branchId, String actor) {
        AuthUser user = findUser(userId);
        user.getBranches().removeIf(branch -> branch.getId().equals(branchId));
        user.setUpdatedBy(actor);
        log.info("Branch removed userId={} branchId={} actor={}", userId, branchId, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse removeRole(UUID userId, UUID roleId, String actor) {
        AuthUser user = findUser(userId);
        user.getRoles().removeIf(role -> role.getId().equals(roleId));
        user.setRole(primaryRole(user.getRoles()));
        user.setUpdatedBy(actor);
        log.info("Role removed userId={} roleId={} actor={}", userId, roleId, actor);
        return mapper.toUserResponse(userRepository.save(user));
    }

    private AuthUser findUser(UUID id) {
        return userRepository.findById(id)
                .filter(user -> user.getStatus() != UserStatus.DEACTIVATED)
                .orElseThrow(UserNotFoundException::new);
    }

    private AuthUser findExistingUser(UUID id) {
        return userRepository.findById(id).orElseThrow(UserNotFoundException::new);
    }

    private void protectSuperAdmin(AuthUser user, String message) {
        boolean superAdmin = user.getRole() == AuthRole.SUPER_ADMIN
                || user.getRoles().stream().anyMatch(role -> "SUPER_ADMIN".equals(role.getCode()));
        if (superAdmin) {
            throw new IamPolicyViolationException(message);
        }
    }

    private Role findRole(UUID roleId) {
        return roleRepository.findById(roleId).filter(role -> !role.isDeleted()).orElseThrow(RoleNotFoundException::new);
    }

    private LibraryBranch findBranch(UUID branchId) {
        return branchRepository.findById(branchId)
                .filter(branch -> !branch.isDeleted())
                .orElseThrow(() -> new com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException("Branch was not found"));
    }

    private Set<Role> resolveRoles(Set<UUID> roleIds) {
        if (roleIds == null || roleIds.isEmpty()) {
            return new LinkedHashSet<>();
        }
        Set<Role> roles = new LinkedHashSet<>(roleRepository.findAllById(roleIds));
        if (roles.size() != roleIds.size()) {
            throw new RoleNotFoundException();
        }
        if (roles.stream().anyMatch(role -> role.isDeleted() || !role.isEnabled())) {
            throw new IamPolicyViolationException("Only active roles can be assigned");
        }
        return roles;
    }

    private Set<LibraryBranch> resolveBranches(Set<UUID> branchIds) {
        if (branchIds == null || branchIds.isEmpty()) {
            return new LinkedHashSet<>();
        }
        Set<LibraryBranch> branches = new LinkedHashSet<>(branchRepository.findAllById(branchIds));
        if (branches.size() != branchIds.size()) {
            throw new IamPolicyViolationException("One or more selected branches were not found");
        }
        if (branches.stream().anyMatch(branch -> branch.isDeleted() || branch.getStatus() != BranchStatus.ACTIVE)) {
            throw new IamPolicyViolationException("Only active branches can be assigned");
        }
        return branches;
    }

    private void enforceCreationPolicy(Set<Role> roles) {
        Set<String> codes = roles.stream().map(Role::getCode).collect(java.util.stream.Collectors.toSet());
        if (codes.contains("SUPER_ADMIN") || codes.contains("MEMBER")) {
            throw new IamPolicyViolationException("Super administrators and members are not created through staff user management");
        }
        if (codes.contains("FACULTY") && roles.stream().noneMatch(role -> "FACULTY".equals(role.getCode()))) {
            throw new IamPolicyViolationException("Faculty users must be created explicitly by library administration");
        }
    }

    private AuthRole primaryRole(Set<Role> roles) {
        return roles.stream()
                .map(Role::getCode)
                .filter(code -> code != null && java.util.Arrays.stream(AuthRole.values()).anyMatch(item -> item.name().equals(code)))
                .findFirst()
                .map(AuthRole::valueOf)
                .orElse(AuthRole.MEMBER);
    }
}
