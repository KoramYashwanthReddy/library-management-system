package com.yashwanth.librarymanagement.modules.search.dto.response;

import java.util.List;

public record SearchAnalyticsResponse(long totalSearches, long noResultSearches, double averageResponseTime,
        List<Metric> topSearches, List<Metric> topModules) {
    public record Metric(String name, long value) {
    }
}
