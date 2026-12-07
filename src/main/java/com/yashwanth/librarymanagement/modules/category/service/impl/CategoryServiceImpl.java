package com.yashwanth.librarymanagement.modules.category.service.impl;

import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.category.dto.request.CreateCategoryRequest;
import com.yashwanth.librarymanagement.modules.category.dto.request.UpdateCategoryRequest;
import com.yashwanth.librarymanagement.modules.category.dto.request.UpdateCategoryStatusRequest;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategoryResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategorySummaryResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategoryTreeResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.PagedCategoryResponse;
import com.yashwanth.librarymanagement.modules.category.entity.Category;
import com.yashwanth.librarymanagement.modules.category.exception.CategoryDeletionException;
import com.yashwanth.librarymanagement.modules.category.exception.CategoryNotFoundException;
import com.yashwanth.librarymanagement.modules.category.mapper.CategoryMapper;
import com.yashwanth.librarymanagement.modules.category.repository.CategoryRepository;
import com.yashwanth.librarymanagement.modules.category.service.CategoryService;
import com.yashwanth.librarymanagement.modules.category.specification.CategorySpecifications;
import com.yashwanth.librarymanagement.modules.category.util.CategoryHierarchyUtil;
import com.yashwanth.librarymanagement.modules.category.validator.CategoryValidator;
import java.util.Comparator;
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
public class CategoryServiceImpl implements CategoryService {
    private final CategoryRepository categoryRepository;
    private final CategoryMapper mapper;
    private final CategoryValidator validator;

    @Override
    @Transactional
    public CategoryResponse create(CreateCategoryRequest request, String actor) {
        validator.validateUniqueForCreate(request.code(), request.name());
        Category parent = resolveParent(request.parentId());
        validator.validateParent(null, parent);
        Category category = Category.builder()
                .code(request.code().toUpperCase())
                .name(request.name())
                .description(request.description())
                .parent(parent)
                .level(CategoryHierarchyUtil.levelFor(parent))
                .displayOrder(request.displayOrder())
                .status(request.status() == null ? Status.ACTIVE : request.status())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        categoryRepository.save(category);
        log.info("Category created id={} code={} actor={}", category.getId(), category.getCode(), actor);
        return mapper.toResponse(category);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedCategoryResponse search(String query, Status status, UUID parentId, Boolean includeDeleted, Pageable pageable) {
        var page = categoryRepository.findAll(CategorySpecifications.search(query, status, parentId, includeDeleted), pageable)
                .map(mapper::toResponse);
        return new PagedCategoryResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse get(UUID id) {
        return mapper.toResponse(findActive(id));
    }

    @Override
    @Transactional
    public CategoryResponse update(UUID id, UpdateCategoryRequest request, String actor) {
        Category category = findActive(id);
        Category parent = resolveParent(request.parentId());
        validator.validateUniqueNameForUpdate(id, request.name());
        validator.validateParent(category, parent);
        category.setName(request.name());
        category.setDescription(request.description());
        category.setParent(parent);
        category.setLevel(CategoryHierarchyUtil.levelFor(parent));
        category.setDisplayOrder(request.displayOrder());
        category.setStatus(request.status() == null ? category.getStatus() : request.status());
        category.setUpdatedBy(actor);
        categoryRepository.save(category);
        log.info("Category updated id={} actor={}", id, actor);
        return mapper.toResponse(category);
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        Category category = findActive(id);
        if (categoryRepository.existsByParentIdAndDeletedFalse(id)) {
            throw new CategoryDeletionException("Category with active child categories cannot be deleted");
        }
        category.setDeleted(true);
        category.setActive(false);
        category.setStatus(Status.DELETED);
        category.setUpdatedBy(actor);
        categoryRepository.save(category);
        log.info("Category soft-deleted id={} actor={}", id, actor);
    }

    @Override
    @Transactional
    public CategoryResponse restore(UUID id, String actor) {
        Category category = categoryRepository.findById(id).orElseThrow(CategoryNotFoundException::new);
        category.setDeleted(false);
        category.setStatus(Status.ACTIVE);
        category.setActive(true);
        category.setUpdatedBy(actor);
        categoryRepository.save(category);
        log.info("Category restored id={} actor={}", id, actor);
        return mapper.toResponse(category);
    }

    @Override
    @Transactional
    public CategoryResponse updateStatus(UUID id, UpdateCategoryStatusRequest request, String actor) {
        Category category = findActive(id);
        category.setStatus(request.status());
        category.setActive(request.status() == Status.ACTIVE);
        category.setUpdatedBy(actor);
        categoryRepository.save(category);
        log.info("Category status changed id={} status={} actor={}", id, request.status(), actor);
        return mapper.toResponse(category);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryTreeResponse> tree() {
        return categoryRepository.findByParentIsNullAndDeletedFalseOrderByDisplayOrderAscNameAsc().stream()
                .map(mapper::toTree)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategorySummaryResponse> rootCategories() {
        return categoryRepository.findByParentIsNullAndDeletedFalseOrderByDisplayOrderAscNameAsc().stream()
                .sorted(Comparator.comparingInt(Category::getDisplayOrder).thenComparing(Category::getName))
                .map(mapper::toSummary)
                .toList();
    }

    private Category resolveParent(UUID parentId) {
        if (parentId == null) {
            return null;
        }
        return findActive(parentId);
    }

    private Category findActive(UUID id) {
        return categoryRepository.findById(id)
                .filter(category -> !category.isDeleted())
                .orElseThrow(CategoryNotFoundException::new);
    }
}
