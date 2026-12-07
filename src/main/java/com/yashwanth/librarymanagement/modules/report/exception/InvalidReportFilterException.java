package com.yashwanth.librarymanagement.modules.report.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class InvalidReportFilterException extends BusinessException {
    public InvalidReportFilterException(String message) {
        super(message);
    }
}
