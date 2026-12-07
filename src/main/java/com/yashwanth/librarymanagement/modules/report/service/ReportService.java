package com.yashwanth.librarymanagement.modules.report.service;

import com.yashwanth.librarymanagement.modules.report.dto.request.GenerateReportRequest;
import com.yashwanth.librarymanagement.modules.report.dto.response.PagedReportResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportDownloadResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportResponse;
import com.yashwanth.librarymanagement.modules.report.dto.response.ReportStatisticsResponse;
import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.entity.ReportType;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface ReportService {
    ReportResponse generate(GenerateReportRequest request, String actor);
    PagedReportResponse search(String query, String generatedBy, ReportType reportType, ExportFormat exportFormat,
            Instant generatedFrom, Instant generatedTo, Boolean includeDeleted, Pageable pageable);
    ReportResponse get(UUID id);
    ReportDownloadResponse download(UUID id);
    void delete(UUID id, String actor);
    ReportStatisticsResponse statistics();
    long cleanupDeletedReports();
}
