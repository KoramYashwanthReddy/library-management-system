package com.yashwanth.librarymanagement.modules.report.mapper;

import com.yashwanth.librarymanagement.modules.report.dto.response.ReportResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportSummaryResponse;
import com.yashwanth.librarymanagement.modules.report.entity.GeneratedReport;
import org.springframework.stereotype.Component;

@Component
public class ReportMapper {
    public ReportResponse toResponse(GeneratedReport report) {
        return new ReportResponse(report.getId(), report.getReportNumber(), report.getReportName(), report.getReportType(),
                report.getExportFormat(), report.getDateFrom(), report.getDateTo(), report.getGeneratedBy(),
                report.getGeneratedTime(), report.getFileName(), report.getContentType(), report.getFileSize(), report.isDeleted());
    }

    public ReportSummaryResponse toSummary(GeneratedReport report) {
        return new ReportSummaryResponse(report.getId(), report.getReportNumber(), report.getReportName(),
                report.getReportType(), report.getExportFormat(), report.getGeneratedBy(), report.getGeneratedTime());
    }
}
