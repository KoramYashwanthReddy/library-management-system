package com.yashwanth.librarymanagement.modules.audit.listener;

import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.audit.service.AuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AuditEventListener {
    private final AuditService auditService;

    @Async
    @EventListener
    public void onAuditEvent(AuditEvent event) {
        try {
            auditService.record(event);
        } catch (RuntimeException ex) {
            log.error("Failed Audit Processing: event={} module={}", event.eventType(), event.moduleName(), ex);
        }
    }
}
