package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response;

public record InventoryAuditReportResponse(long totalAudits, long completedAudits, long missingBooks,
        long misplacedBooks, long damagedBooks, long duplicateBarcodes, long adjustments) {}
