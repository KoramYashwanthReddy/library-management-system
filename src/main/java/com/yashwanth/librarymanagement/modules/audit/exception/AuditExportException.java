package com.yashwanth.librarymanagement.modules.audit.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class AuditExportException extends BusinessException {
    public AuditExportException(String message) {
        super(message);
    }
}
