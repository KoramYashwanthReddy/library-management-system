package com.yashwanth.librarymanagement.modules.digitallibrary.dto.response;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.AssetType;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalAssetStatus;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalStorageProvider;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.Visibility;
import java.time.Instant;
import java.util.UUID;

public record DigitalAssetResponse(UUID id, String assetCode, String title, String subtitle, String description,
        String isbn, AssetType assetType, String fileFormat, Language language, long fileSize, Integer pageCount,
        Long duration, String thumbnailUrl, String previewUrl, DigitalStorageProvider storageProvider, String storagePath,
        String checksum, int version, DigitalAssetStatus status, Visibility visibility, Instant createdAt, Instant updatedAt) {
}
