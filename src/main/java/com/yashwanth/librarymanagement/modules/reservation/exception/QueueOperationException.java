package com.yashwanth.librarymanagement.modules.reservation.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class QueueOperationException extends BusinessException {
    public QueueOperationException(String message) {
        super(message);
    }
}
