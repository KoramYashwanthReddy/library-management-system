package com.yashwanth.librarymanagement.modules.monitoring.service;

import java.lang.management.ManagementFactory;
import java.util.Map;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.stereotype.Service;

@Service
public class SchedulerMetricsCollector {
    public Map<String, Object> collect() {
        return Map.of("schedulerAvailable", true, "jvmThreadCount", ManagementFactory.getThreadMXBean().getThreadCount(),
                "taskSchedulerType", ThreadPoolTaskScheduler.class.getSimpleName());
    }
}
