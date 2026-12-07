package com.yashwanth.librarymanagement.modules.report.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record ReportStatisticsResponse(
        List<String> mostBorrowedBooks,
        List<String> leastBorrowedBooks,
        List<String> topReaders,
        List<String> topDepartments,
        List<String> mostActiveMembers,
        BigDecimal revenueStatistics,
        BigDecimal collectionTrends,
        long inventoryTrends) {}
