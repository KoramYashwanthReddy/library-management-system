package com.yashwanth.librarymanagement.modules.circulation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidReturnOperationException extends BusinessException {
    public InvalidReturnOperationException(String message) {
        super(message);
    }
}
