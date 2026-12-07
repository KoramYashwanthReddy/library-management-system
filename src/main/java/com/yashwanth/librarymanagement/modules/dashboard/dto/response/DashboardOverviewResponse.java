package com.yashwanth.librarymanagement.modules.dashboard.dto.response;

import java.time.Instant;
import java.util.List;

public record DashboardOverviewResponse(
        KpiResponse kpis,
        List<ChartResponse> charts,
        List<TrendResponse> trends,
        AnalyticsResponse insights,
        ActivityResponse activities,
        Instant generatedAt) {
}
