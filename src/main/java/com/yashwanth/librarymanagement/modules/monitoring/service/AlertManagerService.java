package com.yashwanth.librarymanagement.modules.monitoring.service;

import com.yashwanth.librarymanagement.modules.monitoring.dto.AlertResponse;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AlertManagerService {
    private final MetricsService metricsService;

    public List<AlertResponse> alerts() {
        List<AlertResponse> alerts = new ArrayList<>();
        MapExtractor system = new MapExtractor(metricsService.system());
        long heapCommitted = system.longValue("heapCommitted");
        long heapUsed = system.longValue("heapUsed");
        if (heapCommitted > 0 && ((double) heapUsed / heapCommitted) > 0.85) {
            alerts.add(alert("WARN", "HIGH_HEAP_USAGE", "Heap usage is above 85% of committed memory"));
        }
        MapExtractor database = new MapExtractor(metricsService.database());
        if (!database.booleanValue("databaseAvailable")) {
            alerts.add(alert("CRITICAL", "DATABASE_DOWN", "Database health check failed"));
        }
        return alerts;
    }

    private AlertResponse alert(String severity, String code, String message) {
        return new AlertResponse(severity, code, message, Instant.now());
    }

    private record MapExtractor(java.util.Map<String, Object> source) {
        long longValue(String key) {
            Object value = source.get(key);
            return value instanceof Number number ? number.longValue() : 0;
        }

        boolean booleanValue(String key) {
            Object value = source.get(key);
            return value instanceof Boolean bool && bool;
        }
    }
}
