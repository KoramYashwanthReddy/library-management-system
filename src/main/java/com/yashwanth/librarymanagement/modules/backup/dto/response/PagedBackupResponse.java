package com.yashwanth.librarymanagement.modules.backup.dto.response;

import java.util.List;

public record PagedBackupResponse(List<BackupJobResponse> content, int page, int size, long totalElements,
        int totalPages, boolean last) {
}
