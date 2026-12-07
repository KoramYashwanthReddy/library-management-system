package com.yashwanth.librarymanagement.modules.book.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidBookException extends BusinessException {
    public InvalidBookException(String message) {
        super(message);
    }
}
