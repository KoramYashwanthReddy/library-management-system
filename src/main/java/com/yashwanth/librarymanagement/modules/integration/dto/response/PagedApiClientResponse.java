package com.yashwanth.librarymanagement.modules.integration.dto.response;

import java.util.List;

public record PagedApiClientResponse(List<ApiClientResponse> content, int page, int size, long totalElements,
        int totalPages, boolean last) {
}
