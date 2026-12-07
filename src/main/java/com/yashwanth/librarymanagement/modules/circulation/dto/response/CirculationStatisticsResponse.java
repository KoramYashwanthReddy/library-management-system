package com.yashwanth.librarymanagement.modules.circulation.dto.response;

import java.util.List;

public record CirculationStatisticsResponse(
        long todaysIssues,
        long todaysReturns,
        long currentBorrowedBooks,
        long currentOverdueBooks,
        long monthlyIssues,
        long monthlyReturns,
        List<String> topBorrowedBooks,
        List<String> topBorrowers) {}
