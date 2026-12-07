package com.yashwanth.librarymanagement.modules.category.service;

import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.category.dto.request.CreateCategoryRequest;
import com.yashwanth.librarymanagement.modules.category.dto.request.UpdateCategoryRequest;
import com.yashwanth.librarymanagement.modules.category.dto.request.UpdateCategoryStatusRequest;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategoryResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategorySummaryResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.CategoryTreeResponse;
import com.yashwanth.librarymanagement.modules.category.dto.response.PagedCategoryResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface CategoryService {
    CategoryResponse create(CreateCategoryRequest request, String actor);
    PagedCategoryResponse search(String query, Status status, UUID parentId, Boolean includeDeleted, Pageable pageable);
    CategoryResponse get(UUID id);
    CategoryResponse update(UUID id, UpdateCategoryRequest request, String actor);
    void delete(UUID id, String actor);
    CategoryResponse restore(UUID id, String actor);
    CategoryResponse updateStatus(UUID id, UpdateCategoryStatusRequest request, String actor);
    List<CategoryTreeResponse> tree();
    List<CategorySummaryResponse> rootCategories();
}
