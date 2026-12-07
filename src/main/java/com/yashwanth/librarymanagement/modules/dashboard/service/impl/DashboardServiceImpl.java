package com.yashwanth.librarymanagement.modules.dashboard.service.impl;

import com.yashwanth.librarymanagement.modules.book.repository.BookRepository;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.circulation.repository.CirculationTransactionRepository;
import com.yashwanth.librarymanagement.modules.dashboard.analytics.DashboardAnalyticsEngine;
import com.yashwanth.librarymanagement.modules.dashboard.cache.DashboardCacheNames;
import com.yashwanth.librarymanagement.modules.dashboard.dto.request.DashboardFilterRequest;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ActivityResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.AnalyticsResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ChartResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.DashboardOverviewResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.DashboardSummaryResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.KpiResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.TrendResponse;
import com.yashwanth.librarymanagement.modules.dashboard.mapper.DashboardMapper;
import com.yashwanth.librarymanagement.modules.dashboard.repository.DashboardAnalyticsRepository;
import com.yashwanth.librarymanagement.modules.dashboard.service.DashboardService;
import com.yashwanth.librarymanagement.modules.dashboard.validator.DashboardRequestValidator;
import com.yashwanth.librarymanagement.modules.fine.repository.FineRepository;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import com.yashwanth.librarymanagement.modules.reservation.repository.ReservationRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {
    private static final int INSIGHT_LIMIT = 10;
    private static final int ACTIVITY_LIMIT = 10;
    private static final List<CirculationStatus> ACTIVE_CIRCULATION = List.of(CirculationStatus.ISSUED, CirculationStatus.OVERDUE,
            CirculationStatus.RENEWED);

    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final MemberRepository memberRepository;
    private final CirculationTransactionRepository circulationRepository;
    private final ReservationRepository reservationRepository;
    private final FineRepository fineRepository;
    private final DashboardAnalyticsRepository analyticsRepository;
    private final DashboardAnalyticsEngine analyticsEngine;
    private final DashboardMapper dashboardMapper;
    private final DashboardRequestValidator validator;

    @Override
    @Cacheable(cacheNames = DashboardCacheNames.OVERVIEW, key = "#filter")
    public DashboardSummaryResponse summary(DashboardFilterRequest filter) {
        validator.validate(filter);
        log.info("Dashboard Access: summary from {} to {}", filter.effectiveFrom(), filter.effectiveTo());
        ActivityResponse activityResponse = activities(filter);
        return new DashboardSummaryResponse(kpis(filter), trends(filter).stream().limit(3).toList(),
                activityResponse.systemAlerts(), Instant.now());
    }

    @Override
    @Cacheable(cacheNames = DashboardCacheNames.OVERVIEW, key = "'overview:' + #filter")
    public DashboardOverviewResponse overview(DashboardFilterRequest filter) {
        validator.validate(filter);
        log.info("Dashboard Access: overview from {} to {}", filter.effectiveFrom(), filter.effectiveTo());
        return new DashboardOverviewResponse(kpis(filter), charts(filter), trends(filter), insights(filter), activities(filter), Instant.now());
    }

    @Override
    @Cacheable(cacheNames = DashboardCacheNames.KPIS, key = "#filter")
    public KpiResponse kpis(DashboardFilterRequest filter) {
        validator.validate(filter);
        LocalDate today = LocalDate.now();
        BigDecimal collected = fineRepository.sumPaidAmountByPaidDateBetween(filter.effectiveFrom(), filter.effectiveTo());
        BigDecimal revenue = analyticsRepository.paymentRevenue(filter);
        log.info("Analytics Generation: KPI snapshot from {} to {}", filter.effectiveFrom(), filter.effectiveTo());
        return new KpiResponse(
                bookRepository.countByDeletedFalse(),
                bookCopyRepository.countByDeletedFalse(),
                bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.AVAILABLE),
                bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.ISSUED),
                bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.RESERVED),
                circulationRepository.countByDueDateBeforeAndTransactionStatusInAndDeletedFalse(today, ACTIVE_CIRCULATION),
                bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.LOST),
                bookCopyRepository.countByStatusAndDeletedFalse(InventoryStatus.DAMAGED),
                memberRepository.countByDeletedFalse(),
                memberRepository.countByStatusAndDeletedFalse(MembershipStatus.ACTIVE),
                memberRepository.countByStatusAndDeletedFalse(MembershipStatus.EXPIRED),
                memberRepository.countByStatusAndDeletedFalse(MembershipStatus.BLOCKED),
                circulationRepository.countByIssueDateAndDeletedFalse(today),
                circulationRepository.countByReturnDateAndDeletedFalse(today),
                reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.PENDING)
                        + reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.WAITLISTED)
                        + reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.ALLOCATED),
                fineRepository.sumOutstandingAmount(),
                collected,
                revenue.max(collected));
    }

    @Override
    @Cacheable(cacheNames = DashboardCacheNames.CHARTS, key = "#filter")
    public List<ChartResponse> charts(DashboardFilterRequest filter) {
        validator.validate(filter);
        log.info("Chart Generation: dashboard charts from {} to {}", filter.effectiveFrom(), filter.effectiveTo());
        return List.of(
                analyticsEngine.chart("borrow-trend", "Borrow Trend", ChartResponse.ChartType.LINE, analyticsRepository.issueTrend(filter)),
                analyticsEngine.chart("return-trend", "Return Trend", ChartResponse.ChartType.AREA, analyticsRepository.returnTrend(filter)),
                analyticsEngine.chart("reservation-trend", "Reservation Trend", ChartResponse.ChartType.BAR,
                        analyticsRepository.reservationTrend(filter)),
                analyticsEngine.chart("fine-collection", "Fine Collection", ChartResponse.ChartType.STACKED,
                        analyticsRepository.fineCollectionTrend(filter)),
                analyticsEngine.chart("membership-growth", "Membership Growth", ChartResponse.ChartType.DONUT,
                        analyticsRepository.membershipGrowthTrend(filter)),
                analyticsEngine.chart("inventory-growth", "Inventory Growth", ChartResponse.ChartType.HEAT_MAP,
                        analyticsRepository.inventoryGrowthTrend(filter)));
    }

    @Override
    @Cacheable(cacheNames = DashboardCacheNames.TRENDS, key = "#filter")
    public List<TrendResponse> trends(DashboardFilterRequest filter) {
        validator.validate(filter);
        log.info("Analytics Generation: dashboard trends from {} to {}", filter.effectiveFrom(), filter.effectiveTo());
        return List.of(
                new TrendResponse("daily-borrows", "Daily Borrow Trends", "DAILY", analyticsRepository.issueTrend(filter)),
                new TrendResponse("daily-returns", "Daily Return Trends", "DAILY", analyticsRepository.returnTrend(filter)),
                new TrendResponse("daily-reservations", "Reservation Trends", "DAILY", analyticsRepository.reservationTrend(filter)),
                new TrendResponse("fine-collections", "Fine Collection Trends", "DAILY", analyticsRepository.fineCollectionTrend(filter)),
                new TrendResponse("membership-growth", "Membership Growth", "DAILY", analyticsRepository.membershipGrowthTrend(filter)),
                new TrendResponse("inventory-growth", "Inventory Growth", "DAILY", analyticsRepository.inventoryGrowthTrend(filter)));
    }

    @Override
    @Cacheable(cacheNames = DashboardCacheNames.INSIGHTS, key = "#filter")
    public AnalyticsResponse insights(DashboardFilterRequest filter) {
        validator.validate(filter);
        log.info("Analytics Generation: dashboard insights from {} to {}", filter.effectiveFrom(), filter.effectiveTo());
        return new AnalyticsResponse(
                analyticsRepository.mostBorrowedBooks(filter, INSIGHT_LIMIT),
                analyticsRepository.leastBorrowedBooks(filter, INSIGHT_LIMIT),
                analyticsRepository.popularCategories(filter, INSIGHT_LIMIT),
                analyticsRepository.popularAuthors(filter, INSIGHT_LIMIT),
                analyticsRepository.topMembers(filter, INSIGHT_LIMIT),
                analyticsRepository.inactiveMembers(INSIGHT_LIMIT),
                analyticsRepository.booksNeverBorrowed(INSIGHT_LIMIT),
                analyticsRepository.frequentlyOverdueMembers(filter, INSIGHT_LIMIT),
                analyticsRepository.frequentlyLostBooks(filter, INSIGHT_LIMIT),
                analyticsRepository.inventoryAging(INSIGHT_LIMIT));
    }

    @Override
    @Cacheable(cacheNames = DashboardCacheNames.ACTIVITIES, key = "#filter")
    public ActivityResponse activities(DashboardFilterRequest filter) {
        validator.validate(filter);
        log.info("Analytics Generation: executive activities");
        ActivityResponse source = new ActivityResponse(
                List.of(),
                analyticsRepository.recentRegistrations(ACTIVITY_LIMIT),
                analyticsRepository.recentIssues(ACTIVITY_LIMIT),
                analyticsRepository.recentReturns(ACTIVITY_LIMIT),
                analyticsRepository.recentReservations(ACTIVITY_LIMIT),
                analyticsRepository.recentPayments(ACTIVITY_LIMIT),
                List.of(),
                analyticsRepository.criticalNotifications(ACTIVITY_LIMIT));
        List<ActivityResponse.ActivityItem> merged = dashboardMapper.mergeRecentActivities(source, ACTIVITY_LIMIT);
        List<ActivityResponse.ActivityItem> alerts = source.criticalNotifications();
        return new ActivityResponse(merged, source.recentRegistrations(), source.recentIssues(), source.recentReturns(),
                source.recentReservations(), source.recentPayments(), alerts, source.criticalNotifications());
    }
}
