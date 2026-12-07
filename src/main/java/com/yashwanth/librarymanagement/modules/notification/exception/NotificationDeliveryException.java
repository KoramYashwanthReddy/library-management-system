package com.yashwanth.librarymanagement.modules.notification.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class NotificationDeliveryException extends BusinessException {
    public NotificationDeliveryException(String message) {
        super(message);
    }
}
