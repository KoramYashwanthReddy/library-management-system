package com.yashwanth.librarymanagement.modules.backup.dto.response;

import java.util.Base64;
import java.util.UUID;

public record BackupDownloadResponse(UUID backupFileId, String fileName, String contentType, String base64Content) {
    public static BackupDownloadResponse of(UUID backupFileId, String fileName, byte[] content) {
        return new BackupDownloadResponse(backupFileId, fileName, "application/octet-stream",
                Base64.getEncoder().encodeToString(content));
    }
}
