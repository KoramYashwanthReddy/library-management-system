package com.yashwanth.librarymanagement.modules.branch.dto.response;

import java.util.List;

public record PagedBranchResponse(
        List<BranchSummaryResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
