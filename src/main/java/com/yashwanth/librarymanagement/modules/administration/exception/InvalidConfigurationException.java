package com.yashwanth.librarymanagement.modules.administration.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidConfigurationException extends BusinessException {
    public InvalidConfigurationException(String message) {
        super(message);
    }
}
