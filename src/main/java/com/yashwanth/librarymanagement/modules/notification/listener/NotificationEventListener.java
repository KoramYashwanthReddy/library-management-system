package com.yashwanth.librarymanagement.modules.notification.listener;

import com.yashwanth.librarymanagement.modules.notification.event.NotificationRequestedEvent;
import com.yashwanth.librarymanagement.modules.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class NotificationEventListener {
    private final NotificationService notificationService;

    @Async
    @EventListener
    public void onNotificationRequested(NotificationRequestedEvent event) {
        notificationService.send(event.request(), event.actor());
    }
}
