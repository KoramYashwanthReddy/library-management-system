package com.yashwanth.librarymanagement.modules.dashboard.repository;

import com.yashwanth.librarymanagement.modules.dashboard.dto.request.DashboardFilterRequest;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.ActivityResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.AnalyticsResponse;
import com.yashwanth.librarymanagement.modules.dashboard.dto.response.TrendResponse;
import java.math.BigDecimal;
import java.util.List;

public interface DashboardAnalyticsRepository {
    List<TrendResponse.TrendPoint> issueTrend(DashboardFilterRequest filter);

    List<TrendResponse.TrendPoint> returnTrend(DashboardFilterRequest filter);

    List<TrendResponse.TrendPoint> reservationTrend(DashboardFilterRequest filter);

    List<TrendResponse.TrendPoint> fineCollectionTrend(DashboardFilterRequest filter);

    List<TrendResponse.TrendPoint> membershipGrowthTrend(DashboardFilterRequest filter);

    List<TrendResponse.TrendPoint> inventoryGrowthTrend(DashboardFilterRequest filter);

    List<AnalyticsResponse.RankedItem> mostBorrowedBooks(DashboardFilterRequest filter, int limit);

    List<AnalyticsResponse.RankedItem> leastBorrowedBooks(DashboardFilterRequest filter, int limit);

    List<AnalyticsResponse.RankedItem> popularCategories(DashboardFilterRequest filter, int limit);

    List<AnalyticsResponse.RankedItem> popularAuthors(DashboardFilterRequest filter, int limit);

    List<AnalyticsResponse.RankedItem> topMembers(DashboardFilterRequest filter, int limit);

    List<AnalyticsResponse.RankedItem> inactiveMembers(int limit);

    List<AnalyticsResponse.RankedItem> booksNeverBorrowed(int limit);

    List<AnalyticsResponse.RankedItem> frequentlyOverdueMembers(DashboardFilterRequest filter, int limit);

    List<AnalyticsResponse.RankedItem> frequentlyLostBooks(DashboardFilterRequest filter, int limit);

    List<AnalyticsResponse.RankedItem> inventoryAging(int limit);

    List<ActivityResponse.ActivityItem> recentRegistrations(int limit);

    List<ActivityResponse.ActivityItem> recentIssues(int limit);

    List<ActivityResponse.ActivityItem> recentReturns(int limit);

    List<ActivityResponse.ActivityItem> recentReservations(int limit);

    List<ActivityResponse.ActivityItem> recentPayments(int limit);

    List<ActivityResponse.ActivityItem> criticalNotifications(int limit);

    BigDecimal paymentRevenue(DashboardFilterRequest filter);
}
