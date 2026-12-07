package com.yashwanth.librarymanagement.modules.backup.service;

import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateBackupScheduleRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.request.UpdateBackupScheduleRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupScheduleResponse;
import java.util.List;
import java.util.UUID;

public interface BackupScheduleService {
    BackupScheduleResponse create(CreateBackupScheduleRequest request);
    BackupScheduleResponse update(UUID id, UpdateBackupScheduleRequest request);
    void delete(UUID id);
    List<BackupScheduleResponse> list();
    void executeDueSchedules();
}
