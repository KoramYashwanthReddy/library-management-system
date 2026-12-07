package com.yashwanth.librarymanagement.modules.asset.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidFileException extends BusinessException {
    public InvalidFileException(String message) {
        super(message);
    }
}
