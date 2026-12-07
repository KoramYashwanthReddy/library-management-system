package com.yashwanth.librarymanagement.modules.monitoring.service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BusinessMetricsCollector {
    private final JdbcTemplate jdbcTemplate;

    public Map<String, Object> collect() {
        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("booksIssuedToday", countWhere("library_circulation_transactions", "issue_date = current_date"));
        metrics.put("booksReturnedToday", countWhere("library_circulation_transactions", "return_date = current_date"));
        metrics.put("activeMembers", countWhere("library_members", "status = 'ACTIVE'"));
        metrics.put("overdueBooks", countWhere("library_circulation_transactions", "due_date < current_date and return_date is null"));
        metrics.put("reservations", count("library_reservations"));
        metrics.put("fineCollectionToday", scalar("select coalesce(sum(amount),0) from library_fine_payments where payment_date = current_date"));
        metrics.put("booksAdded", count("library_books"));
        metrics.put("procurementRequests", count("library_procurements"));
        metrics.put("inventoryAudits", count("library_inventory_audits"));
        metrics.put("snapshotDate", LocalDate.now());
        return metrics;
    }

    private long count(String table) {
        return scalar("select count(*) from " + table).longValue();
    }

    private long countWhere(String table, String clause) {
        return scalar("select count(*) from " + table + " where " + clause).longValue();
    }

    private Number scalar(String sql) {
        try {
            Number value = jdbcTemplate.queryForObject(sql, Number.class);
            return value == null ? 0 : value;
        } catch (Exception ex) {
            return 0;
        }
    }
}
