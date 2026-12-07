package com.yashwanth.librarymanagement.modules.dashboard.mapper;

import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ActivityResponse;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class DashboardMapper {
    public List<ActivityResponse.ActivityItem> mergeRecentActivities(ActivityResponse activities, int limit) {
        return java.util.stream.Stream.of(activities.recentRegistrations(), activities.recentIssues(), activities.recentReturns(),
                        activities.recentReservations(), activities.recentPayments(), activities.criticalNotifications())
                .flatMap(List::stream)
                .sorted(Comparator.comparing(ActivityResponse.ActivityItem::occurredAt).reversed())
                .limit(limit)
                .toList();
    }
}
