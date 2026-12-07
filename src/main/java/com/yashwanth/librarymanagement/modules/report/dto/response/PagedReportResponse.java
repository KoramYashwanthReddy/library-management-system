package com.yashwanth.librarymanagement.modules.report.dto.response;

import java.util.List;

public record PagedReportResponse(
        List<ReportResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
