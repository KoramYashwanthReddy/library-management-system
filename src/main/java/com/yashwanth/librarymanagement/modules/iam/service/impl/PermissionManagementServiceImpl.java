package com.yashwanth.librarymanagement.modules.iam.service.impl;

import com.yashwanth.librarymanagement.modules.iam.dto.request.CreatePermissionRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdatePermissionRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.PermissionResponse;
import com.yashwanth.librarymanagement.modules.iam.entity.Permission;
import com.yashwanth.librarymanagement.modules.iam.entity.PermissionCategory;
import com.yashwanth.librarymanagement.modules.iam.exception.PermissionNotFoundException;
import com.yashwanth.librarymanagement.modules.iam.mapper.IamMapper;
import com.yashwanth.librarymanagement.modules.iam.repository.PermissionRepository;
import com.yashwanth.librarymanagement.modules.iam.service.PermissionManagementService;
import com.yashwanth.librarymanagement.modules.iam.specification.PermissionSpecifications;
import com.yashwanth.librarymanagement.modules.iam.validator.IamValidator;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class PermissionManagementServiceImpl implements PermissionManagementService {
    private final PermissionRepository permissionRepository;
    private final IamMapper mapper;
    private final IamValidator validator;

    @Override
    @Transactional
    public PermissionResponse create(CreatePermissionRequest request, String actor) {
        validator.uniquePermission(request.code());
        Permission permission = Permission.builder()
                .code(request.code().toUpperCase())
                .name(request.name())
                .description(request.description())
                .category(request.category())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        permissionRepository.save(permission);
        log.info("Permission created code={} actor={}", permission.getCode(), actor);
        return mapper.toPermissionResponse(permission);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> search(String query, PermissionCategory category, Pageable pageable) {
        return permissionRepository.findAll(PermissionSpecifications.activeSearch(query, category), pageable)
                .map(mapper::toPermissionResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PermissionResponse get(UUID id) {
        return mapper.toPermissionResponse(findActive(id));
    }

    @Override
    @Transactional
    public PermissionResponse update(UUID id, UpdatePermissionRequest request, String actor) {
        Permission permission = findActive(id);
        permission.setName(request.name());
        permission.setDescription(request.description());
        permission.setCategory(request.category());
        permission.setUpdatedBy(actor);
        log.info("Permission updated id={} actor={}", id, actor);
        return mapper.toPermissionResponse(permissionRepository.save(permission));
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        Permission permission = findActive(id);
        permission.setDeleted(true);
        permission.setUpdatedBy(actor);
        permissionRepository.save(permission);
        log.info("Permission soft-deleted id={} actor={}", id, actor);
    }

    private Permission findActive(UUID id) {
        return permissionRepository.findById(id)
                .filter(permission -> !permission.isDeleted())
                .orElseThrow(PermissionNotFoundException::new);
    }
}
