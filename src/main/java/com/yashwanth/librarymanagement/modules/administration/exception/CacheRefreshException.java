package com.yashwanth.librarymanagement.modules.administration.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class CacheRefreshException extends BusinessException {
    public CacheRefreshException(String message) {
        super(message);
    }
}
