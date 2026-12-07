package com.yashwanth.librarymanagement.modules.report.scheduler;

import com.yashwanth.librarymanagement.modules.report.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReportScheduler {
    private final ReportService reportService;

    @Scheduled(cron = "0 45 0 * * *")
    public void runDailyReportMaintenance() {
        long cleaned = reportService.cleanupDeletedReports();
        log.info("Scheduled report maintenance completed cleaned={}", cleaned);
    }

    @Scheduled(cron = "0 0 1 * * MON")
    public void prepareWeeklyReportWindow() {
        log.debug("Weekly scheduled report window prepared for future email/cloud export integrations");
    }

    @Scheduled(cron = "0 0 2 1 * *")
    public void prepareMonthlyReportWindow() {
        log.debug("Monthly scheduled report window prepared for future BI/report distribution integrations");
    }
}
