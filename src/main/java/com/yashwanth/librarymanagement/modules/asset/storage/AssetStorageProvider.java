package com.yashwanth.librarymanagement.modules.asset.storage;

import com.yashwanth.librarymanagement.modules.asset.entity.StorageProvider;

public interface AssetStorageProvider {
    StorageProvider provider();

    StoredObject store(String storedFileName, byte[] content, String mimeType);

    byte[] read(String storagePath);

    void delete(String storagePath);
}
