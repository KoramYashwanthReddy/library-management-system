package com.yashwanth.librarymanagement.modules.asset.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class StorageException extends BusinessException {
    public StorageException(String message) {
        super(message);
    }
}
