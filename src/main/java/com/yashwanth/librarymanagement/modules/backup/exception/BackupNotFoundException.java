package com.yashwanth.librarymanagement.modules.backup.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class BackupNotFoundException extends BusinessException {
    public BackupNotFoundException(String message) {
        super(message);
    }
}
