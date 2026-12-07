package com.yashwanth.librarymanagement.modules.dashboard.service;

import com.yashwanth.librarymanagement.modules.dashboard.dto.request.DashboardFilterRequest;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ActivityResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.AnalyticsResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ChartResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.DashboardOverviewResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.DashboardSummaryResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.KpiResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.TrendResponse;
import java.util.List;

public interface DashboardService {
    DashboardSummaryResponse summary(DashboardFilterRequest filter);

    DashboardOverviewResponse overview(DashboardFilterRequest filter);

    KpiResponse kpis(DashboardFilterRequest filter);

    List<ChartResponse> charts(DashboardFilterRequest filter);

    List<TrendResponse> trends(DashboardFilterRequest filter);

    AnalyticsResponse insights(DashboardFilterRequest filter);

    ActivityResponse activities(DashboardFilterRequest filter);
}
