package com.yashwanth.librarymanagement.modules.integration.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class ApiClientNotFoundException extends BusinessException {
    public ApiClientNotFoundException(String message) {
        super(message);
    }
}
