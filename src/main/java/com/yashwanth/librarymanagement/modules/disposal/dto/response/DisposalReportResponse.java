package com.yashwanth.librarymanagement.modules.disposal.dto.response;

public record DisposalReportResponse(long totalDisposed, long damagedBooks, long lostBooks, long donatedBooks,
        long recycledBooks, long auctionedBooks) {}
