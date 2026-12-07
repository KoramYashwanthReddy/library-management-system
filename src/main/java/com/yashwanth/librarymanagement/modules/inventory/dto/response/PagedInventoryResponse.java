package com.yashwanth.librarymanagement.modules.inventory.dto.response;

import java.util.List;

public record PagedInventoryResponse(
        List<BookCopyResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
