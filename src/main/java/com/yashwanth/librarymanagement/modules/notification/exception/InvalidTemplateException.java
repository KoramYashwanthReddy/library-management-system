package com.yashwanth.librarymanagement.modules.notification.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidTemplateException extends BusinessException {
    public InvalidTemplateException(String message) {
        super(message);
    }
}
