package com.yashwanth.librarymanagement.modules.publisher.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidPublisherException extends BusinessException {
    public InvalidPublisherException(String message) {
        super(message);
    }
}
