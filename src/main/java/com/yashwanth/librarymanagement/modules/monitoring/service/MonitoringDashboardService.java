package com.yashwanth.librarymanagement.modules.monitoring.service;

import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class MonitoringDashboardService {
    public Map<String, Object> grafanaDashboardDefinitions() {
        return Map.of("dashboards", java.util.List.of("Application Overview", "API Dashboard", "Database Dashboard",
                "Security Dashboard", "Business Dashboard", "JVM Dashboard", "Backup Dashboard", "Inventory Dashboard"),
                "datasource", "Prometheus", "prometheusEndpoint", "/actuator/prometheus");
    }
}
