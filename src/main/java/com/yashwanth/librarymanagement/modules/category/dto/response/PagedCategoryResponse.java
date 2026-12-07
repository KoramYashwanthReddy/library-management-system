package com.yashwanth.librarymanagement.modules.category.dto.response;

import java.util.List;

public record PagedCategoryResponse(
        List<CategoryResponse> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
