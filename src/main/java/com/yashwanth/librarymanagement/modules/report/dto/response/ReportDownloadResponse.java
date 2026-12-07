package com.yashwanth.librarymanagement.modules.report.dto.response;

import java.util.Base64;
import java.util.UUID;

public record ReportDownloadResponse(
        UUID id,
        String fileName,
        String contentType,
        long fileSize,
        String base64Content) {
    public static ReportDownloadResponse of(UUID id, String fileName, String contentType, byte[] content) {
        return new ReportDownloadResponse(id, fileName, contentType, content.length, Base64.getEncoder().encodeToString(content));
    }
}
