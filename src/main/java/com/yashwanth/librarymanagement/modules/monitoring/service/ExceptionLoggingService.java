package com.yashwanth.librarymanagement.modules.monitoring.service;

import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class ExceptionLoggingService {
    public void log(Throwable throwable, String category) {
        log.error("exception category={} correlationId={} message={}", category, MDC.get("correlationId"),
                throwable.getMessage(), throwable);
    }
}
