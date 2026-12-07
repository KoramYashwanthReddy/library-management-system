package com.yashwanth.librarymanagement.modules.iam.service;

import com.yashwanth.librarymanagement.modules.iam.dto.request.CreateRoleRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdateRoleRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.RoleResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface RoleManagementService {
    RoleResponse create(CreateRoleRequest request, String actor);
    List<RoleResponse> search(String query, Pageable pageable);
    RoleResponse get(UUID id);
    RoleResponse update(UUID id, UpdateRoleRequest request, String actor);
    void delete(UUID id, String actor);
    RoleResponse cloneRole(UUID id, CreateRoleRequest request, String actor);
    RoleResponse enable(UUID id, String actor);
    RoleResponse disable(UUID id, String actor);
    RoleResponse assignPermission(UUID roleId, UUID permissionId, String actor);
    RoleResponse removePermission(UUID roleId, UUID permissionId, String actor);
}
