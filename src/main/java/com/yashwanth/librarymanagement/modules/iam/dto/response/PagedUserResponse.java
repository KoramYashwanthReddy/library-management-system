package com.yashwanth.librarymanagement.modules.iam.dto.response;

import java.util.List;

public record PagedUserResponse(
        List<UserResponse> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
