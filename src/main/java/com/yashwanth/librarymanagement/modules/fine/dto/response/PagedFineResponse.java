package com.yashwanth.librarymanagement.modules.fine.dto.response;

import java.util.List;

public record PagedFineResponse(
        List<FineResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
