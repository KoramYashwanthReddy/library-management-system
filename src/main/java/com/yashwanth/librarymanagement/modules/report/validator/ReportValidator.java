package com.yashwanth.librarymanagement.modules.report.validator;

import com.yashwanth.librarymanagement.modules.report.dto.request.GenerateReportRequest;
import com.yashwanth.librarymanagement.modules.report.exception.InvalidReportFilterException;
import lombok.experimental.UtilityClass;

@UtilityClass
public class ReportValidator {
    public static void validate(GenerateReportRequest request) {
        if (request.dateFrom() != null && request.dateTo() != null && request.dateTo().isBefore(request.dateFrom())) {
            throw new InvalidReportFilterException("Report end date cannot be before start date");
        }
    }
}
