package com.yashwanth.librarymanagement.modules.disposal.dto.response;

import java.util.List;

public record PagedDisposalResponse(List<DisposalResponse> content, int page, int size, long totalElements,
        int totalPages, boolean last) {}
