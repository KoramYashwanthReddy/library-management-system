package com.yashwanth.librarymanagement.modules.report.dto.response;

import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.entity.ReportType;
import java.time.Instant;
import java.util.UUID;

public record ReportSummaryResponse(
        UUID id,
        String reportNumber,
        String reportName,
        ReportType reportType,
        ExportFormat exportFormat,
        String generatedBy,
        Instant generatedTime) {}
