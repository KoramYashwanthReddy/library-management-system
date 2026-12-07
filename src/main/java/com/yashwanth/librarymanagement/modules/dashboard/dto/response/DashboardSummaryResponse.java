package com.yashwanth.librarymanagement.modules.dashboard.dto.response;

import java.time.Instant;
import java.util.List;

public record DashboardSummaryResponse(
        KpiResponse kpis,
        List<TrendResponse> headlineTrends,
        List<ActivityResponse.ActivityItem> alerts,
        Instant generatedAt) {
}
