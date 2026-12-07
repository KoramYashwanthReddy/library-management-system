package com.yashwanth.librarymanagement.modules.audit.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidAuditFilterException extends BusinessException {
    public InvalidAuditFilterException(String message) {
        super(message);
    }
}
