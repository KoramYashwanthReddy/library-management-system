package com.yashwanth.librarymanagement.modules.dashboard.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ActivityResponse(
        List<ActivityItem> recentActivities,
        List<ActivityItem> recentRegistrations,
        List<ActivityItem> recentIssues,
        List<ActivityItem> recentReturns,
        List<ActivityItem> recentReservations,
        List<ActivityItem> recentPayments,
        List<ActivityItem> systemAlerts,
        List<ActivityItem> criticalNotifications) {
    public record ActivityItem(UUID id, String type, String title, String description, Instant occurredAt, String severity) {
    }
}
