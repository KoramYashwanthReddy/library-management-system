package com.yashwanth.librarymanagement.modules.fine.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidFineOperationException extends BusinessException {
    public InvalidFineOperationException(String message) {
        super(message);
    }
}
