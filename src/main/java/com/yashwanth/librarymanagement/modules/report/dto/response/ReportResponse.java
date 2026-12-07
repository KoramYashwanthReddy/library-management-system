package com.yashwanth.librarymanagement.modules.report.dto.response;

import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.entity.ReportType;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ReportResponse(
        UUID id,
        String reportNumber,
        String reportName,
        ReportType reportType,
        ExportFormat exportFormat,
        LocalDate dateFrom,
        LocalDate dateTo,
        String generatedBy,
        Instant generatedTime,
        String fileName,
        String contentType,
        long fileSize,
        boolean deleted) {}
