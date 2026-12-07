package com.yashwanth.librarymanagement.modules.iam.validator;

import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.iam.exception.DuplicatePermissionException;
import com.yashwanth.librarymanagement.modules.iam.exception.DuplicateRoleException;
import com.yashwanth.librarymanagement.modules.iam.exception.DuplicateUserException;
import com.yashwanth.librarymanagement.modules.iam.repository.PermissionRepository;
import com.yashwanth.librarymanagement.modules.iam.repository.RoleRepository;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class IamValidator {
    private final AuthUserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    public void uniqueUser(String username, String email, String employeeMemberId) {
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new DuplicateUserException("Username already exists");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateUserException("Email already exists");
        }
        if (userRepository.existsByEmployeeMemberIdIgnoreCase(employeeMemberId)) {
            throw new DuplicateUserException("Employee / member ID already exists");
        }
    }

    public void uniqueUserForUpdate(UUID userId, String email, String employeeMemberId) {
        userRepository.findByEmailIgnoreCase(email)
                .filter(user -> !user.getId().equals(userId))
                .ifPresent(user -> { throw new DuplicateUserException("Email already exists"); });
        userRepository.findByEmployeeMemberIdIgnoreCase(employeeMemberId)
                .filter(user -> !user.getId().equals(userId))
                .ifPresent(user -> { throw new DuplicateUserException("Employee / member ID already exists"); });
    }

    public void uniqueRole(String code) {
        if (roleRepository.existsByCodeIgnoreCaseAndDeletedFalse(code)) {
            throw new DuplicateRoleException("Role code already exists");
        }
    }

    public void uniquePermission(String code) {
        if (permissionRepository.existsByCodeIgnoreCaseAndDeletedFalse(code)) {
            throw new DuplicatePermissionException("Permission code already exists");
        }
    }
}
