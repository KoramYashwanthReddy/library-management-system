package com.yashwanth.librarymanagement.modules.report.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class ReportGenerationException extends BusinessException {
    public ReportGenerationException(String message) {
        super(message);
    }
}
