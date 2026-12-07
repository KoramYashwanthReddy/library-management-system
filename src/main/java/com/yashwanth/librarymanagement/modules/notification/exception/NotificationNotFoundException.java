package com.yashwanth.librarymanagement.modules.notification.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class NotificationNotFoundException extends ResourceNotFoundException {
    public NotificationNotFoundException() {
        super("Notification not found");
    }
}
