package com.yashwanth.librarymanagement.modules.monitoring.service;

import com.yashwanth.librarymanagement.modules.integration.service.ApiUsageService;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ApiMetricsCollector {
    private final ApiUsageService apiUsageService;

    public Map<String, Object> collect() {
        var stats = apiUsageService.statistics();
        return Map.of("totalApiCalls", stats.totalApiCalls(), "averageResponseTime", stats.averageResponseTime(),
                "errorResponses", stats.errorResponses(), "tooManyRequests", stats.tooManyRequests(),
                "topEndpoints", stats.topEndpoints(), "topClients", stats.topClients());
    }
}
