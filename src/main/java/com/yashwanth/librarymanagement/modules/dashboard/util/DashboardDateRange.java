package com.yashwanth.librarymanagement.modules.dashboard.util;

import java.time.LocalDate;

public record DashboardDateRange(LocalDate from, LocalDate to) {
    public static DashboardDateRange of(LocalDate from, LocalDate to) {
        return new DashboardDateRange(from, to);
    }
}
