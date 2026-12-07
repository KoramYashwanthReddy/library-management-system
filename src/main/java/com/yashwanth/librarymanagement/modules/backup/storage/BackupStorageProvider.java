package com.yashwanth.librarymanagement.modules.backup.storage;

public interface BackupStorageProvider {
    StoredBackup store(String fileName, byte[] content);
    byte[] read(String filePath);
    void delete(String filePath);
}
