package com.yashwanth.librarymanagement.modules.backup.storage;

import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;

public record StoredBackup(String fileName, String filePath, long size, StorageProvider provider) {
}
