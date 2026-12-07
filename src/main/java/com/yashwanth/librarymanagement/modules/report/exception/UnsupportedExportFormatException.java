package com.yashwanth.librarymanagement.modules.report.exception;

import com.yashwanth.librarymanagement.common.exception.BusinessException;

public class UnsupportedExportFormatException extends BusinessException {
    public UnsupportedExportFormatException() {
        super("Unsupported export format");
    }
}
