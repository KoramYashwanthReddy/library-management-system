package com.yashwanth.librarymanagement.modules.notification.email;

public interface EmailQueueService {
    void enqueue(EmailMessage message);
}
