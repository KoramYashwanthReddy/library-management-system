package com.yashwanth.librarymanagement.modules.dashboard.analytics;

import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ChartResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.TrendResponse;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class DashboardAnalyticsEngine {
    public ChartResponse chart(String chartId, String title, ChartResponse.ChartType type, List<TrendResponse.TrendPoint> points) {
        return new ChartResponse(chartId, title, type, points.stream().map(TrendResponse.TrendPoint::label).toList(),
                List.of(new ChartResponse.ChartSeries(title, points.stream().map(TrendResponse.TrendPoint::value).toList())));
    }
}
