package com.yashwanth.librarymanagement.modules.integration.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class IntegrationException extends BusinessException {
    public IntegrationException(String message) {
        super(message);
    }
}
