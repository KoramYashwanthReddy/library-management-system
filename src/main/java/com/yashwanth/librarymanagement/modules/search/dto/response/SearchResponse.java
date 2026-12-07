package com.yashwanth.librarymanagement.modules.search.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record SearchResponse(String keyword, long totalResults, long executionTimeMs, int page, int size,
        Map<String, Long> groupedCounts, List<SearchResultItem> results, Instant searchedAt) {
}
