package com.yashwanth.librarymanagement.modules.circulation.dto.response;

import java.util.List;

public record PagedCirculationResponse(
        List<CirculationResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
