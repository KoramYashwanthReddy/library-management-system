package com.yashwanth.librarymanagement.modules.iam.mapper;

import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.iam.dto.response.PermissionResponse;
import com.yashwanth.librarymanagement.modules.iam.dto.response.RoleResponse;
import com.yashwanth.librarymanagement.modules.iam.dto.response.UserResponse;
import com.yashwanth.librarymanagement.modules.iam.entity.Permission;
import com.yashwanth.librarymanagement.modules.iam.entity.Role;
import java.util.Comparator;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class IamMapper {
    public UserResponse toUserResponse(AuthUser user) {
        return new UserResponse(user.getId(), user.getEmployeeMemberId(), user.getUsername(), user.getFullName(),
                user.getEmail(), user.getPhone(), user.getDepartment(), user.getCourse(), user.getAcademicYear(),
                user.getSemester(), user.getGender(), user.getProfilePictureUrl(), user.getStatus(),
                user.isEnabled(), user.isAccountNonLocked(), user.isPasswordChangeRequired(),
                user.isProfileCompletionRequired(), user.isEmailVerified(), toBranchIds(user),
                toRoleResponses(user.getRoles()), user.getCreatedAt(),
                user.getUpdatedAt(), user.getCreatedBy(), user.getUpdatedBy());
    }

    public RoleResponse toRoleResponse(Role role) {
        return new RoleResponse(role.getId(), role.getCode(), role.getName(), role.getDescription(), role.isSystemRole(),
                role.isEnabled(), role.getHierarchyLevel(), toPermissionResponses(role.getPermissions()),
                role.getCreatedAt(), role.getUpdatedAt());
    }

    public PermissionResponse toPermissionResponse(Permission permission) {
        return new PermissionResponse(permission.getId(), permission.getCode(), permission.getName(),
                permission.getDescription(), permission.getCategory(), permission.getCreatedAt(), permission.getUpdatedAt());
    }

    private Set<RoleResponse> toRoleResponses(Set<Role> roles) {
        return roles.stream()
                .filter(role -> !role.isDeleted())
                .sorted(Comparator.comparing(Role::getCode))
                .map(this::toRoleResponse)
                .collect(Collectors.toCollection(java.util.LinkedHashSet::new));
    }

    private Set<java.util.UUID> toBranchIds(AuthUser user) {
        return user.getBranches().stream()
                .map(com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch::getId)
                .collect(Collectors.toCollection(java.util.LinkedHashSet::new));
    }

    private Set<PermissionResponse> toPermissionResponses(Set<Permission> permissions) {
        return permissions.stream()
                .filter(permission -> !permission.isDeleted())
                .sorted(Comparator.comparing(Permission::getCode))
                .map(this::toPermissionResponse)
                .collect(Collectors.toCollection(java.util.LinkedHashSet::new));
    }
}
