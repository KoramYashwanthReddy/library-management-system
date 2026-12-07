package com.yashwanth.librarymanagement.modules.notification.email;

import java.util.Map;

public interface NotificationEmailService {
    void sendWelcome(String to, Map<String, Object> variables);

    void sendPasswordReset(String to, Map<String, Object> variables);

    void sendPasswordResetOtp(String to, Map<String, Object> variables);

    void sendRegistrationOtp(String to, Map<String, Object> variables);

    void sendBookIssued(String to, Map<String, Object> variables);

    void sendFineGenerated(String to, Map<String, Object> variables);

    void sendReportReady(String to, Map<String, Object> variables);
}
