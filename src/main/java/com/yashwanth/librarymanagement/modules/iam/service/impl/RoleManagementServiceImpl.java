package com.yashwanth.librarymanagement.modules.iam.service.impl;

import com.yashwanth.librarymanagement.modules.iam.dto.request.CreateRoleRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.request.UpdateRoleRequest;
import com.yashwanth.librarymanagement.modules.iam.dto.response.RoleResponse;
import com.yashwanth.librarymanagement.modules.iam.entity.Permission;
import com.yashwanth.librarymanagement.modules.iam.entity.Role;
import com.yashwanth.librarymanagement.modules.iam.exception.PermissionNotFoundException;
import com.yashwanth.librarymanagement.modules.iam.exception.RoleNotFoundException;
import com.yashwanth.librarymanagement.modules.iam.exception.IamPolicyViolationException;
import com.yashwanth.librarymanagement.modules.iam.mapper.IamMapper;
import com.yashwanth.librarymanagement.modules.iam.repository.PermissionRepository;
import com.yashwanth.librarymanagement.modules.iam.repository.RoleRepository;
import com.yashwanth.librarymanagement.modules.iam.service.RoleManagementService;
import com.yashwanth.librarymanagement.modules.iam.specification.RoleSpecifications;
import com.yashwanth.librarymanagement.modules.iam.validator.IamValidator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class RoleManagementServiceImpl implements RoleManagementService {
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final IamMapper mapper;
    private final IamValidator validator;

    @Override
    @Transactional
    public RoleResponse create(CreateRoleRequest request, String actor) {
        validator.uniqueRole(request.code());
        Role role = Role.builder()
                .code(request.code().toUpperCase())
                .name(request.name())
                .description(request.description())
                .enabled(true)
                .systemRole(false)
                .permissions(resolvePermissions(request.permissionIds()))
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        roleRepository.save(role);
        log.info("Role created code={} actor={}", role.getCode(), actor);
        return mapper.toRoleResponse(role);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RoleResponse> search(String query, Pageable pageable) {
        return roleRepository.findAll(RoleSpecifications.activeSearch(query), pageable).map(mapper::toRoleResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public RoleResponse get(UUID id) {
        return mapper.toRoleResponse(findActive(id));
    }

    @Override
    @Transactional
    public RoleResponse update(UUID id, UpdateRoleRequest request, String actor) {
        Role role = findActive(id);
        assertCustomRole(role, "System roles cannot be renamed or modified");
        role.setName(request.name());
        role.setDescription(request.description());
        role.setUpdatedBy(actor);
        log.info("Role updated id={} actor={}", id, actor);
        return mapper.toRoleResponse(roleRepository.save(role));
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        Role role = findActive(id);
        assertCustomRole(role, "System roles cannot be deleted");
        role.setDeleted(true);
        role.setUpdatedBy(actor);
        roleRepository.save(role);
        log.info("Role soft-deleted id={} actor={}", id, actor);
    }

    @Override
    @Transactional
    public RoleResponse cloneRole(UUID id, CreateRoleRequest request, String actor) {
        Role source = findActive(id);
        validator.uniqueRole(request.code());
        Role role = Role.builder()
                .code(request.code().toUpperCase())
                .name(request.name())
                .description(request.description() == null ? "Cloned from " + source.getCode() : request.description())
                .systemRole(false)
                .enabled(true)
                .hierarchyLevel(source.getHierarchyLevel())
                .permissions(new LinkedHashSet<>(source.getPermissions()))
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        roleRepository.save(role);
        log.info("Role cloned sourceId={} code={} actor={}", id, role.getCode(), actor);
        return mapper.toRoleResponse(role);
    }

    @Override
    @Transactional
    public RoleResponse enable(UUID id, String actor) {
        Role role = findActive(id);
        role.setEnabled(true);
        role.setUpdatedBy(actor);
        log.info("Role enabled id={} actor={}", id, actor);
        return mapper.toRoleResponse(roleRepository.save(role));
    }

    @Override
    @Transactional
    public RoleResponse disable(UUID id, String actor) {
        Role role = findActive(id);
        assertCustomRole(role, "System roles cannot be disabled");
        role.setEnabled(false);
        role.setUpdatedBy(actor);
        log.info("Role disabled id={} actor={}", id, actor);
        return mapper.toRoleResponse(roleRepository.save(role));
    }

    @Override
    @Transactional
    public RoleResponse assignPermission(UUID roleId, UUID permissionId, String actor) {
        Role role = findActive(roleId);
        if (!role.isEnabled()) {
            throw new IamPolicyViolationException("Permissions cannot be assigned to a disabled role");
        }
        Permission permission = permissionRepository.findById(permissionId)
                .filter(item -> !item.isDeleted())
                .orElseThrow(PermissionNotFoundException::new);
        role.getPermissions().add(permission);
        role.setUpdatedBy(actor);
        log.info("Permission assigned roleId={} permissionId={} actor={}", roleId, permissionId, actor);
        return mapper.toRoleResponse(roleRepository.save(role));
    }

    @Override
    @Transactional
    public RoleResponse removePermission(UUID roleId, UUID permissionId, String actor) {
        Role role = findActive(roleId);
        assertCustomRole(role, "System role permissions are managed by bootstrap policy");
        role.getPermissions().removeIf(permission -> permission.getId().equals(permissionId));
        role.setUpdatedBy(actor);
        log.info("Permission removed roleId={} permissionId={} actor={}", roleId, permissionId, actor);
        return mapper.toRoleResponse(roleRepository.save(role));
    }

    private Set<Permission> resolvePermissions(Set<UUID> permissionIds) {
        if (permissionIds == null || permissionIds.isEmpty()) {
            return new LinkedHashSet<>();
        }
        return new LinkedHashSet<>(permissionRepository.findAllById(permissionIds));
    }

    private Role findActive(UUID id) {
        return roleRepository.findById(id).filter(role -> !role.isDeleted()).orElseThrow(RoleNotFoundException::new);
    }

    private void assertCustomRole(Role role, String message) {
        if (role.isSystemRole()) {
            throw new IamPolicyViolationException(message);
        }
    }
}
