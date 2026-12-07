package com.yashwanth.librarymanagement.modules.backup.dto.response;

import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;
import java.time.LocalDate;
import java.util.UUID;

public record BackupFileResponse(UUID id, String fileName, String filePath, long fileSize, String checksum,
        boolean encrypted, boolean compressed, StorageProvider storageProvider, LocalDate retentionUntil, boolean deleted) {
}
