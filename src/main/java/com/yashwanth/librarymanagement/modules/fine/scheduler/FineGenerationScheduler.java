package com.yashwanth.librarymanagement.modules.fine.scheduler;

import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class FineGenerationScheduler {
    @Scheduled(cron = "0 30 0 * * *")
    public void generateAutomaticFines() {
        log.debug("Automatic fine generation scheduled for future circulation-event reconciliation");
    }
}
