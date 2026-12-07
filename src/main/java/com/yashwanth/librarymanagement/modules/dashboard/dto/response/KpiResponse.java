package com.yashwanth.librarymanagement.modules.dashboard.dto.response;

import java.math.BigDecimal;

public record KpiResponse(
        long totalBooks,
        long totalBookCopies,
        long availableCopies,
        long issuedBooks,
        long reservedBooks,
        long overdueBooks,
        long lostBooks,
        long damagedBooks,
        long totalMembers,
        long activeMembers,
        long expiredMembers,
        long blockedMembers,
        long todayIssues,
        long todayReturns,
        long todayReservations,
        BigDecimal outstandingFines,
        BigDecimal collectedFines,
        BigDecimal revenue) {
}
