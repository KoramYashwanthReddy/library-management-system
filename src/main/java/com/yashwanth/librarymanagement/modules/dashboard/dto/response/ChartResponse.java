package com.yashwanth.librarymanagement.modules.dashboard.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record ChartResponse(String chartId, String title, ChartType type, List<String> labels, List<ChartSeries> series) {
    public enum ChartType {
        LINE, BAR, PIE, AREA, DONUT, STACKED, HEAT_MAP, TIMELINE
    }

    public record ChartSeries(String name, List<BigDecimal> values) {
    }
}
