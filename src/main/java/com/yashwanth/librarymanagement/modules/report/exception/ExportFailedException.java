package com.yashwanth.librarymanagement.modules.report.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class ExportFailedException extends BusinessException {
    public ExportFailedException(String message) {
        super(message);
    }
}
