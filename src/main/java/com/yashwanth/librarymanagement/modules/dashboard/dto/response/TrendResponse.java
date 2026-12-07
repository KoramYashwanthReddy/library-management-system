package com.yashwanth.librarymanagement.modules.dashboard.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record TrendResponse(String trendId, String title, String granularity, List<TrendPoint> points) {
    public record TrendPoint(LocalDate periodStart, String label, BigDecimal value) {
    }
}
