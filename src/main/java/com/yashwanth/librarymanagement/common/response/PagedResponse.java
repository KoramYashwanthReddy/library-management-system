package com.yashwanth.librarymanagement.common.response;

import java.util.List;
import lombok.Builder;

@Builder
public record PagedResponse<T>(
        List<T> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
