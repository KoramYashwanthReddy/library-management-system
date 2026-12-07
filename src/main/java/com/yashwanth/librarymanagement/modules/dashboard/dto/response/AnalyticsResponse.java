package com.yashwanth.librarymanagement.modules.dashboard.dto.response;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record AnalyticsResponse(
        List<RankedItem> mostBorrowedBooks,
        List<RankedItem> leastBorrowedBooks,
        List<RankedItem> popularCategories,
        List<RankedItem> popularAuthors,
        List<RankedItem> topMembers,
        List<RankedItem> inactiveMembers,
        List<RankedItem> booksNeverBorrowed,
        List<RankedItem> frequentlyOverdueMembers,
        List<RankedItem> frequentlyLostBooks,
        List<RankedItem> inventoryAging) {
    public record RankedItem(UUID id, String code, String label, BigDecimal metric, String metricLabel) {
    }
}
