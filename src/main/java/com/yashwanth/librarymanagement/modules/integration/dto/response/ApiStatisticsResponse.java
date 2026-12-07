package com.yashwanth.librarymanagement.modules.integration.dto.response;

import java.util.List;

public record ApiStatisticsResponse(long totalApiCalls, double averageResponseTime, long errorResponses,
        long tooManyRequests, List<Metric> topEndpoints, List<Metric> topClients) {
    public record Metric(String name, long value) {
    }
}
