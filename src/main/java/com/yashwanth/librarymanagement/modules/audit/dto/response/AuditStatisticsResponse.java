package com.yashwanth.librarymanagement.modules.audit.dto.response;

import java.util.List;

public record AuditStatisticsResponse(
        long totalAuditEvents,
        long securityEvents,
        long failedLogins,
        long successfulLogins,
        long configurationChanges,
        long bookTransactions,
        long paymentActivities,
        List<Metric> topActiveUsers,
        List<Metric> moduleActivityCounts) {
    public record Metric(String key, long count) {
    }
}
