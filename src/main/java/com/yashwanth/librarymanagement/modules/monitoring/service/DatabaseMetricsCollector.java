package com.yashwanth.librarymanagement.modules.monitoring.service;

import com.zaxxer.hikari.HikariDataSource;
import java.util.LinkedHashMap;
import java.util.Map;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DatabaseMetricsCollector {
    private final DataSource dataSource;

    public Map<String, Object> collect() {
        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("databaseAvailable", isAvailable());
        if (dataSource instanceof HikariDataSource hikari) {
            metrics.put("activeConnections", hikari.getHikariPoolMXBean().getActiveConnections());
            metrics.put("idleConnections", hikari.getHikariPoolMXBean().getIdleConnections());
            metrics.put("totalConnections", hikari.getHikariPoolMXBean().getTotalConnections());
            metrics.put("threadsAwaitingConnection", hikari.getHikariPoolMXBean().getThreadsAwaitingConnection());
            metrics.put("maximumPoolSize", hikari.getMaximumPoolSize());
        }
        return metrics;
    }

    private boolean isAvailable() {
        try (var connection = dataSource.getConnection()) {
            return connection.isValid(2);
        } catch (Exception ex) {
            return false;
        }
    }
}
