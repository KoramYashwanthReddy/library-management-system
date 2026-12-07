package com.yashwanth.librarymanagement.modules.author.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidAuthorException extends BusinessException {
    public InvalidAuthorException(String message) {
        super(message);
    }
}
