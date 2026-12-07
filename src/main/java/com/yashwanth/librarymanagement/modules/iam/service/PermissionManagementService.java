package com.yashwanth.librarymanagement.modules.iam.service;

import com.yashwanth.librarymanagement.modules.iam.dto.request.CreatePermissionRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdatePermissionRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.PermissionResponse;
import com.yashwanth.librarymanagement.modules.iam.entity.PermissionCategory;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface PermissionManagementService {
    PermissionResponse create(CreatePermissionRequest request, String actor);
    List<PermissionResponse> search(String query, PermissionCategory category, Pageable pageable);
    PermissionResponse get(UUID id);
    PermissionResponse update(UUID id, UpdatePermissionRequest request, String actor);
    void delete(UUID id, String actor);
}
