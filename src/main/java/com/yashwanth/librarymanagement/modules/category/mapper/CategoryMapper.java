package com.yashwanth.librarymanagement.modules.category.mapper;

import com.yashwanth.librarymanagement.modules.category.dto.response.CategoryResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategorySummaryResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategoryTreeResponse;
import com.yashwanth.librarymanagement.modules.category.entity.Category;
import java.util.Comparator;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {
    public CategoryResponse toResponse(Category category) {
        return new CategoryResponse(category.getId(), category.getCode(), category.getName(), category.getDescription(),
                toSummary(category.getParent()), category.getLevel(), category.getDisplayOrder(), category.getStatus(),
                category.isActive(), category.isDeleted(), category.getCreatedAt(), category.getUpdatedAt(),
                category.getCreatedBy(), category.getUpdatedBy());
    }

    public CategorySummaryResponse toSummary(Category category) {
        if (category == null) {
            return null;
        }
        return new CategorySummaryResponse(category.getId(), category.getCode(), category.getName(), category.getLevel(),
                category.getDisplayOrder(), category.getStatus());
    }

    public CategoryTreeResponse toTree(Category category) {
        return new CategoryTreeResponse(category.getId(), category.getCode(), category.getName(), category.getDescription(),
                category.getLevel(), category.getDisplayOrder(), category.getStatus(),
                category.getChildren().stream()
                        .filter(child -> !child.isDeleted())
                        .sorted(Comparator.comparingInt(Category::getDisplayOrder).thenComparing(Category::getName))
                        .map(this::toTree)
                        .toList());
    }
}
