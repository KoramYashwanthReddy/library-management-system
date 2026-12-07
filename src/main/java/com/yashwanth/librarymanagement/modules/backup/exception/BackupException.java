package com.yashwanth.librarymanagement.modules.backup.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class BackupException extends BusinessException {
    public BackupException(String message) {
        super(message);
    }
}
