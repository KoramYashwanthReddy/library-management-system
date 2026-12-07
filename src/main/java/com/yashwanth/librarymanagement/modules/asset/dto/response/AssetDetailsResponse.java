package com.yashwanth.librarymanagement.modules.asset.dto.response;

import com.yashwanth.librarymanagement.modules.asset.entity.AssetCategory;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetVisibility;
import com.yashwanth.librarymanagement.modules.asset.entity.StorageProvider;
import com.yashwanth.librarymanagement.modules.asset.entity.VirusScanStatus;
import java.time.Instant;
import java.util.UUID;

public record AssetDetailsResponse(
        UUID id,
        String assetNumber,
        String originalFileName,
        String storedFileName,
        String fileExtension,
        String mimeType,
        long fileSize,
        String checksum,
        StorageProvider storageProvider,
        String storagePath,
        String downloadUrl,
        String thumbnailUrl,
        String previewUrl,
        int version,
        AssetCategory assetCategory,
        String assetType,
        UUID bookId,
        UUID memberId,
        UUID authorId,
        String uploadedBy,
        AssetVisibility visibility,
        long downloadCount,
        Instant lastDownloaded,
        VirusScanStatus virusScanStatus,
        String remarks,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {
}
