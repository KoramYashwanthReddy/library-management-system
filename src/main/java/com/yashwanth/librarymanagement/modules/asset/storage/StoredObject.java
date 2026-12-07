package com.yashwanth.librarymanagement.modules.asset.storage;

import com.yashwanth.librarymanagement.modules.asset.entity.StorageProvider;

public record StoredObject(
        StorageProvider provider,
        String storagePath,
        String downloadUrl,
        String previewUrl,
        String thumbnailUrl) {
}
