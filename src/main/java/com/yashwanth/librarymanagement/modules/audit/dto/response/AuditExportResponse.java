package com.yashwanth.librarymanagement.modules.audit.dto.response;

import java.time.Instant;

public record AuditExportResponse(
        String fileName,
        String contentType,
        String contentBase64,
        long recordCount,
        Instant exportedAt) {
}
