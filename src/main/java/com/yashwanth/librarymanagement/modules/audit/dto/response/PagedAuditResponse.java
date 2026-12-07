package com.yashwanth.librarymanagement.modules.audit.dto.response;

import java.util.List;

public record PagedAuditResponse(
        List<AuditSummaryResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {
}
