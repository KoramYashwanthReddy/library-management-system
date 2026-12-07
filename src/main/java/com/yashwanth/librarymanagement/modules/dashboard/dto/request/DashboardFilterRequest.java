package com.yashwanth.librarymanagement.modules.dashboard.dto.request;

import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import jakarta.validation.constraints.AssertTrue;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;

public record DashboardFilterRequest(
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate dateFrom,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate dateTo,
        String branch,
        UUID categoryId,
        String department,
        MemberType memberType,
        InventoryStatus bookStatus,
        String librarySection) {
    public LocalDate effectiveFrom() {
        return dateFrom == null ? LocalDate.now().minusDays(29) : dateFrom;
    }

    public LocalDate effectiveTo() {
        return dateTo == null ? LocalDate.now() : dateTo;
    }

    @AssertTrue(message = "dateTo must be on or after dateFrom")
    public boolean isValidDateRange() {
        return dateFrom == null || dateTo == null || !dateTo.isBefore(dateFrom);
    }
}
