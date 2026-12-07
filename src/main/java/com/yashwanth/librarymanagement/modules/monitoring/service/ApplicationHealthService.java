package com.yashwanth.librarymanagement.modules.monitoring.service;

import com.yashwanth.librarymanagement.modules.monitoring.dto.HealthSnapshotResponse;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ApplicationHealthService {
    private final DatabaseMetricsCollector databaseMetricsCollector;
    private final SchedulerMetricsCollector schedulerMetricsCollector;

    public HealthSnapshotResponse health() {
        Map<String, Object> components = new LinkedHashMap<>();
        Map<String, Object> database = databaseMetricsCollector.collect();
        components.put("application", Map.of("status", "UP"));
        components.put("database", database);
        components.put("scheduler", schedulerMetricsCollector.collect());
        String status = Boolean.TRUE.equals(database.get("databaseAvailable")) ? "UP" : "DOWN";
        return new HealthSnapshotResponse(status, Instant.now(), components);
    }
}
