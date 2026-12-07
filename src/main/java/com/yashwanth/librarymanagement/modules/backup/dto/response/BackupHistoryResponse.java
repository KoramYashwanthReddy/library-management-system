package com.yashwanth.librarymanagement.modules.backup.dto.response;

import java.time.Instant;
import java.util.UUID;

public record BackupHistoryResponse(UUID id, String backupNumber, String event, Instant eventTime, String performedBy,
        String remarks) {
}
