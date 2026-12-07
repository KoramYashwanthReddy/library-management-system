package com.yashwanth.librarymanagement.modules.circulation.scheduler;

import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class OverdueCirculationScheduler {
    @Scheduled(cron = "0 15 0 * * *")
    public void markOverdueTransactions() {
        log.debug("Overdue circulation scan scheduled for future batch state transition support");
    }
}
