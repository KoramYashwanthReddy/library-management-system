package com.yashwanth.librarymanagement.modules.asset.dto.response;

import com.yashwanth.librarymanagement.modules.asset.entity.AssetCategory;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetVisibility;
import com.yashwanth.librarymanagement.modules.asset.entity.StorageProvider;
import com.yashwanth.librarymanagement.modules.asset.entity.VirusScanStatus;
import java.time.Instant;
import java.util.UUID;

public record AssetResponse(
        UUID id,
        String assetNumber,
        String originalFileName,
        String fileExtension,
        String mimeType,
        long fileSize,
        StorageProvider storageProvider,
        int version,
        AssetCategory assetCategory,
        String assetType,
        AssetVisibility visibility,
        long downloadCount,
        VirusScanStatus virusScanStatus,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt) {
}
