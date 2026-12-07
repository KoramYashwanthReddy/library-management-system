package com.yashwanth.librarymanagement.modules.branch.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record BranchStatisticsResponse(
        long totalBranches,
        long activeBranches,
        long inactiveBranches,
        long maintenanceBranches,
        List<Metric> booksPerBranch,
        List<Metric> membersPerBranch,
        List<Metric> librariansPerBranch,
        long activeCirculations,
        long reservations,
        BigDecimal revenue,
        long storageUsageBytes,
        List<Metric> branchRankings) {
    public record Metric(String label, long value) {}
}
