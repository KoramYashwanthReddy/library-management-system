package com.yashwanth.librarymanagement.modules.notification.email.impl;

import com.yashwanth.librarymanagement.modules.notification.email.EmailMessage;
import com.yashwanth.librarymanagement.modules.notification.email.EmailQueueService;
import com.yashwanth.librarymanagement.modules.notification.email.MailSenderService;
import com.yashwanth.librarymanagement.modules.notification.email.NotificationEmailService;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DefaultNotificationEmailService implements NotificationEmailService {
    private final EmailQueueService emailQueueService;
    private final MailSenderService mailSenderService;

    @Override
    public void sendWelcome(String to, Map<String, Object> variables) {
        emailQueueService.enqueue(new EmailMessage(to, "Welcome to Enterprise Library Management System", "notifications/welcome", variables));
    }

    @Override
    public void sendPasswordReset(String to, Map<String, Object> variables) {
        emailQueueService.enqueue(new EmailMessage(to, "Reset your library account password", "notifications/password-reset", variables));
    }

    @Override
    public void sendPasswordResetOtp(String to, Map<String, Object> variables) {
        mailSenderService.send(new EmailMessage(to, "Your library password reset OTP", "notifications/password-reset", variables));
    }

    @Override
    public void sendRegistrationOtp(String to, Map<String, Object> variables) {
        mailSenderService.send(new EmailMessage(to, "Verify your library account email", "notifications/email-verification", variables));
    }

    @Override
    public void sendBookIssued(String to, Map<String, Object> variables) {
        emailQueueService.enqueue(new EmailMessage(to, "Your book has been issued", "book/book-issued", variables));
    }

    @Override
    public void sendFineGenerated(String to, Map<String, Object> variables) {
        emailQueueService.enqueue(new EmailMessage(to, "Fine generated on your library account", "book/fine-generated", variables));
    }

    @Override
    public void sendReportReady(String to, Map<String, Object> variables) {
        emailQueueService.enqueue(new EmailMessage(to, "Your report is ready", "reports/report-ready", variables));
    }
}
