package com.yashwanth.librarymanagement.modules.fine.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidPaymentException extends BusinessException {
    public InvalidPaymentException(String message) {
        super(message);
    }
}
