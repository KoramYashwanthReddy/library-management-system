package com.yashwanth.librarymanagement.modules.report.exception;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;

public class ReportNotFoundException extends ResourceNotFoundException {
    public ReportNotFoundException() {
        super("Report not found");
    }
}
