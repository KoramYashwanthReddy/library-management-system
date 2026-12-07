package com.yashwanth.librarymanagement.modules.dashboard.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.modules.dashboard.dto.request.DashboardFilterRequest;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ActivityResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.AnalyticsResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ChartResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.DashboardOverviewResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.DashboardSummaryResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.KpiResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.TrendResponse;
import com.yashwanth.librarymanagement.modules.dashboard.service.DashboardService;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequiredArgsConstructor
@Tag(name = "Dashboard & Analytics")
@SecurityRequirement(name = "bearer-jwt")
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "View dashboard summary", description = "Returns dashboard KPIs, headline trends and alerts.")
    public DashboardSummaryResponse dashboard(@Valid @Parameter(hidden = true) DashboardFilterRequest filter) {
        return dashboardService.summary(filter);
    }

    @GetMapping("/overview")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "View dashboard overview", description = "Returns KPIs, charts, trends, insights and executive activity panels.")
    public DashboardOverviewResponse overview(@Valid @Parameter(hidden = true) DashboardFilterRequest filter) {
        return dashboardService.overview(filter);
    }

    @GetMapping("/kpis")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER')")
    @Operation(summary = "View dashboard KPIs", description = "Returns operational, inventory, member and finance KPI cards.")
    public KpiResponse kpis(@Valid @Parameter(hidden = true) DashboardFilterRequest filter) {
        return dashboardService.kpis(filter);
    }

    @GetMapping("/charts")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "View dashboard charts", description = "Returns chart-ready BI datasets for line, bar, area, donut, stacked, heat map and timeline visualizations.")
    public List<ChartResponse> charts(@Valid @Parameter(hidden = true) DashboardFilterRequest filter) {
        return dashboardService.charts(filter);
    }

    @GetMapping("/trends")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "View dashboard trends", description = "Returns borrow, return, reservation, fine, membership and inventory trends.")
    public List<TrendResponse> trends(@Valid @Parameter(hidden = true) DashboardFilterRequest filter) {
        return dashboardService.trends(filter);
    }

    @GetMapping("/insights")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "View library insights", description = "Returns ranked operational insights such as most borrowed books, top members and inventory aging.")
    public AnalyticsResponse insights(@Valid @Parameter(hidden = true) DashboardFilterRequest filter) {
        return dashboardService.insights(filter);
    }

    @GetMapping("/activities")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "View executive activities", description = "Returns recent registrations, issues, returns, reservations, payments and critical notifications.")
    public ActivityResponse activities(@Valid @Parameter(hidden = true) DashboardFilterRequest filter) {
        return dashboardService.activities(filter);
    }
}
