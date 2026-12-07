package com.yashwanth.librarymanagement.modules.notification.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class NotificationSchedulingException extends BusinessException {
    public NotificationSchedulingException(String message) {
        super(message);
    }
}
