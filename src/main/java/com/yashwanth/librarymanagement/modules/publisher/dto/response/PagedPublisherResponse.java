package com.yashwanth.librarymanagement.modules.publisher.dto.response;

import java.util.List;

public record PagedPublisherResponse(
        List<PublisherResponse> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
