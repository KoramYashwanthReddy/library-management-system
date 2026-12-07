package com.yashwanth.librarymanagement.modules.category.validator;

import com.yashwanth.librarymanagement.modules.category.entity.Category;
import com.yashwanth.librarymanagement.modules.category.exception.DuplicateCategoryException;
import com.yashwanth.librarymanagement.modules.category.exception.InvalidCategoryHierarchyException;
import com.yashwanth.librarymanagement.modules.category.repository.CategoryRepository;
import com.yashwanth.librarymanagement.modules.category.util.CategoryHierarchyUtil;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CategoryValidator {
    private final CategoryRepository categoryRepository;

    public void validateUniqueForCreate(String code, String name) {
        if (categoryRepository.existsByCodeIgnoreCaseAndDeletedFalse(code)) {
            throw new DuplicateCategoryException("Category code already exists");
        }
        if (categoryRepository.existsByNameIgnoreCaseAndDeletedFalse(name)) {
            throw new DuplicateCategoryException("Category name already exists");
        }
    }

    public void validateUniqueNameForUpdate(UUID id, String name) {
        categoryRepository.findByNameIgnoreCaseAndDeletedFalse(name)
                .filter(category -> !category.getId().equals(id))
                .ifPresent(category -> { throw new DuplicateCategoryException("Category name already exists"); });
    }

    public void validateParent(Category category, Category parent) {
        if (parent == null) {
            return;
        }
        if (category != null && parent.getId().equals(category.getId())) {
            throw new InvalidCategoryHierarchyException("Category cannot be assigned as its own parent");
        }
        if (category != null && CategoryHierarchyUtil.isDescendantOf(parent, category.getId())) {
            throw new InvalidCategoryHierarchyException("Circular category hierarchy is not allowed");
        }
    }
}
