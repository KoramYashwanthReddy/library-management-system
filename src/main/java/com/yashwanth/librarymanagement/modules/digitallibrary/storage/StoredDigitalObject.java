package com.yashwanth.librarymanagement.modules.digitallibrary.storage;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalStorageProvider;

public record StoredDigitalObject(String fileName, String storagePath, long size, String checksum,
        DigitalStorageProvider provider) {
}
