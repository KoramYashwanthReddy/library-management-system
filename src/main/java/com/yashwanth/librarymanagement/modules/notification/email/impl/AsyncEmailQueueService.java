package com.yashwanth.librarymanagement.modules.notification.email.impl;

import com.yashwanth.librarymanagement.modules.notification.email.EmailMessage;
import com.yashwanth.librarymanagement.modules.notification.email.EmailQueueService;
import com.yashwanth.librarymanagement.modules.notification.email.MailSenderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AsyncEmailQueueService implements EmailQueueService {
    private final MailSenderService mailSenderService;

    @Async
    @Override
    public void enqueue(EmailMessage message) {
        log.info("Email queued template={} recipient={}", message.template(), message.to());
        try {
            mailSenderService.send(message);
        } catch (RuntimeException exception) {
            log.error("Email delivery failed template={} recipient={} reason={}",
                    message.template(), message.to(), exception.getMessage(), exception);
        }
    }
}
