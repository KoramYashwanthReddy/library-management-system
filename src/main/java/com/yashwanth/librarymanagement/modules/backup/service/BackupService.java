package com.yashwanth.librarymanagement.modules.backup.service;

import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateBackupRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateRestoreRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupDownloadResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupHistoryResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupJobResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupStatisticsResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupVerificationResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.PagedBackupResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.RestoreJobResponse;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupStatus;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;
import com.yashwanth.librarymanagement.modules.backup.entity.TriggerType;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface BackupService {
    BackupJobResponse create(CreateBackupRequest request, TriggerType triggerType, String actor);
    PagedBackupResponse search(String query, BackupType type, BackupStatus status, String createdBy, Instant from,
            Instant to, StorageProvider provider, Boolean encrypted, Pageable pageable);
    BackupJobResponse get(UUID id);
    BackupVerificationResponse verify(UUID id, String actor);
    RestoreJobResponse restore(UUID id, CreateRestoreRequest request, String actor);
    BackupDownloadResponse download(UUID id, String actor);
    void delete(UUID id, String actor);
    org.springframework.data.domain.Page<BackupHistoryResponse> history(Pageable pageable);
    BackupStatisticsResponse statistics();
    int cleanupExpired(String actor);
}
