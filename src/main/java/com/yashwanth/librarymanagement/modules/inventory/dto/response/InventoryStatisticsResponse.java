package com.yashwanth.librarymanagement.modules.inventory.dto.response;

public record InventoryStatisticsResponse(
        long totalCopies,
        long availableCopies,
        long issuedCopies,
        long reservedCopies,
        long lostCopies,
        long damagedCopies,
        long repairCopies,
        long discardedCopies) {}
