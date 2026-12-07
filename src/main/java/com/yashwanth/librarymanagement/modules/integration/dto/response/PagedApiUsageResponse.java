package com.yashwanth.librarymanagement.modules.integration.dto.response;

import java.util.List;

public record PagedApiUsageResponse(List<ApiUsageResponse> content, int page, int size, long totalElements,
        int totalPages, boolean last) {
}
