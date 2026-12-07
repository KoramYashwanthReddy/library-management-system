package com.yashwanth.librarymanagement.modules.book.dto.response;

import java.util.List;

public record PagedBookResponse(
        List<BookResponse> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
