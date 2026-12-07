package com.yashwanth.librarymanagement.modules.backup.engine;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;

public interface BackupEngine {
    BackupArtifact create(BackupType backupType);
    byte[] restorePayload(byte[] storedContent);
}
