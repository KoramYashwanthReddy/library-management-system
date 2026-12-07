package com.yashwanth.librarymanagement.modules.author.dto.response;

import java.util.List;

public record PagedAuthorResponse(
        List<AuthorResponse> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
