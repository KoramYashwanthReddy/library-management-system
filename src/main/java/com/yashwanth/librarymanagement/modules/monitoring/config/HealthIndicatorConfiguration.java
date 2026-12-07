package com.yashwanth.librarymanagement.modules.monitoring.config;

import com.yashwanth.librarymanagement.modules.backup.repository.BackupJobRepository;
import com.yashwanth.librarymanagement.modules.notification.repository.NotificationRepository;
import javax.sql.DataSource;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class HealthIndicatorConfiguration {
    @Bean
    HealthIndicator applicationHealthIndicator() {
        return () -> Health.up().withDetail("application", "library-management-system").build();
    }

    @Bean
    HealthIndicator databaseConnectivityHealthIndicator(DataSource dataSource) {
        return () -> {
            try (var connection = dataSource.getConnection()) {
                return connection.isValid(2) ? Health.up().withDetail("database", "reachable").build()
                        : Health.down().withDetail("database", "invalid connection").build();
            } catch (Exception ex) {
                return Health.down(ex).build();
            }
        };
    }

    @Bean
    HealthIndicator backupModuleHealthIndicator(BackupJobRepository repository) {
        return () -> Health.up().withDetail("backupJobs", repository.count()).build();
    }

    @Bean
    HealthIndicator notificationModuleHealthIndicator(NotificationRepository repository) {
        return () -> Health.up().withDetail("notifications", repository.count()).build();
    }

    @Bean
    HealthIndicator schedulerHealthIndicator() {
        return () -> Health.up().withDetail("scheduler", "enabled").build();
    }

    @Bean
    HealthIndicator externalApiConnectivityHealthIndicator() {
        return () -> Health.up().withDetail("externalApiConnectivity", "not_configured").build();
    }
}
