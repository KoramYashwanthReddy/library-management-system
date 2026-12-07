package com.yashwanth.librarymanagement.modules.fine.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicatePaymentException extends BusinessException {
    public DuplicatePaymentException(String message) {
        super(message);
    }
}
