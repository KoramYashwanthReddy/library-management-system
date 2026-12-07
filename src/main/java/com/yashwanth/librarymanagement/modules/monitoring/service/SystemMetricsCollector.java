package com.yashwanth.librarymanagement.modules.monitoring.service;

import java.lang.management.ManagementFactory;
import java.lang.management.MemoryUsage;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class SystemMetricsCollector {
    public Map<String, Object> collect() {
        Runtime runtime = Runtime.getRuntime();
        MemoryUsage heap = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage();
        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("timestamp", Instant.now());
        metrics.put("availableProcessors", runtime.availableProcessors());
        metrics.put("heapUsed", heap.getUsed());
        metrics.put("heapCommitted", heap.getCommitted());
        metrics.put("nonHeapUsed", ManagementFactory.getMemoryMXBean().getNonHeapMemoryUsage().getUsed());
        metrics.put("threadCount", ManagementFactory.getThreadMXBean().getThreadCount());
        metrics.put("daemonThreadCount", ManagementFactory.getThreadMXBean().getDaemonThreadCount());
        metrics.put("loadedClassCount", ManagementFactory.getClassLoadingMXBean().getLoadedClassCount());
        metrics.put("systemLoadAverage", ManagementFactory.getOperatingSystemMXBean().getSystemLoadAverage());
        return metrics;
    }
}
