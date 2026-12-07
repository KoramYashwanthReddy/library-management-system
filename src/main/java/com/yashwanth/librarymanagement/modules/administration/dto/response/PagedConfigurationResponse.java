package com.yashwanth.librarymanagement.modules.administration.dto.response;

import java.util.List;

public record PagedConfigurationResponse(
        List<ConfigurationSummaryResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {
}
