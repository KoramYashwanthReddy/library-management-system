package com.yashwanth.librarymanagement.modules.administration.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class DuplicateConfigurationKeyException extends BusinessException {
    public DuplicateConfigurationKeyException(String key) {
        super("Configuration key already exists: " + key);
    }
}
