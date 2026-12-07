package com.yashwanth.librarymanagement.modules.iam.service;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.modules.iam.dto.request.CreateUserRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.ResetUserPasswordRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdateUserRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.PagedUserResponse;
import com.yashwanth.librarymanagement.modules.iam.dto.response.UserResponse;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface UserManagementService {
    UserResponse create(CreateUserRequest request, String actor);
    PagedUserResponse search(String query, UserStatus status, Pageable pageable);
    UserResponse get(UUID id);
    UserResponse update(UUID id, UpdateUserRequest request, String actor);
    void delete(UUID id, String actor);
    UserResponse activate(UUID id, String actor);
    UserResponse deactivate(UUID id, String actor);
    UserResponse lock(UUID id, String actor);
    UserResponse unlock(UUID id, String actor);
    UserResponse resetPassword(UUID id, ResetUserPasswordRequest request, String actor);
    UserResponse assignRole(UUID userId, UUID roleId, String actor);
    UserResponse removeRole(UUID userId, UUID roleId, String actor);
    UserResponse assignBranch(UUID userId, UUID branchId, String actor);
    UserResponse removeBranch(UUID userId, UUID branchId, String actor);
}
