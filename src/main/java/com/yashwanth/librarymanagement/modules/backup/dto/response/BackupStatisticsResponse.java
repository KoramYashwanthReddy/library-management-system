package com.yashwanth.librarymanagement.modules.backup.dto.response;

import java.util.List;

public record BackupStatisticsResponse(long totalBackups, long completedBackups, long failedBackups, long runningBackups,
        long verifiedBackups, long totalStorageUsed, double failureRate, double averageCompressionRatio,
        List<Metric> statusCounts, List<Metric> typeCounts) {
    public record Metric(String name, long value) {
    }
}
