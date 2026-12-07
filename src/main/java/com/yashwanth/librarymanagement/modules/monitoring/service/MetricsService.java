package com.yashwanth.librarymanagement.modules.monitoring.service;

import com.yashwanth.librarymanagement.modules.monitoring.dto.MetricSnapshotResponse;
import io.micrometer.core.instrument.MeterRegistry;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MetricsService {
    private final MeterRegistry meterRegistry;
    private final SystemMetricsCollector systemMetricsCollector;
    private final DatabaseMetricsCollector databaseMetricsCollector;
    private final ApiMetricsCollector apiMetricsCollector;
    private final SecurityMetricsCollector securityMetricsCollector;
    private final BusinessMetricsCollector businessMetricsCollector;
    private final SchedulerMetricsCollector schedulerMetricsCollector;

    public MetricSnapshotResponse all() {
        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("system", system());
        metrics.put("database", database());
        metrics.put("api", api());
        metrics.put("security", security());
        metrics.put("business", business());
        metrics.put("scheduler", scheduler());
        metrics.put("meterCount", meterRegistry.getMeters().size());
        return new MetricSnapshotResponse(Instant.now(), metrics);
    }

    public Map<String, Object> system() {
        return systemMetricsCollector.collect();
    }

    public Map<String, Object> database() {
        return databaseMetricsCollector.collect();
    }

    public Map<String, Object> api() {
        return apiMetricsCollector.collect();
    }

    public Map<String, Object> security() {
        return securityMetricsCollector.collect();
    }

    public Map<String, Object> business() {
        return businessMetricsCollector.collect();
    }

    public Map<String, Object> scheduler() {
        return schedulerMetricsCollector.collect();
    }
}
