package com.yashwanth.librarymanagement.modules.asset.mapper;

import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetDetailsResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetResponse;
import com.yashwanth.librarymanagement.modules.asset.entity.DigitalAsset;
import org.springframework.stereotype.Component;

@Component
public class DigitalAssetMapper {
    public AssetResponse toResponse(DigitalAsset asset) {
        return new AssetResponse(asset.getId(), asset.getAssetNumber(), asset.getOriginalFileName(), asset.getFileExtension(),
                asset.getMimeType(), asset.getFileSize(), asset.getStorageProvider(), asset.getVersion(), asset.getAssetCategory(),
                asset.getAssetType(), asset.getVisibility(), asset.getDownloadCount(), asset.getVirusScanStatus(), asset.isDeleted(),
                asset.getCreatedAt(), asset.getUpdatedAt());
    }

    public AssetDetailsResponse toDetails(DigitalAsset asset) {
        return new AssetDetailsResponse(asset.getId(), asset.getAssetNumber(), asset.getOriginalFileName(), asset.getStoredFileName(),
                asset.getFileExtension(), asset.getMimeType(), asset.getFileSize(), asset.getChecksum(), asset.getStorageProvider(),
                asset.getStoragePath(), asset.getDownloadUrl(), asset.getThumbnailUrl(), asset.getPreviewUrl(), asset.getVersion(),
                asset.getAssetCategory(), asset.getAssetType(), asset.getBook() == null ? null : asset.getBook().getId(),
                asset.getMember() == null ? null : asset.getMember().getId(), asset.getAuthor() == null ? null : asset.getAuthor().getId(),
                asset.getUploadedBy(), asset.getVisibility(), asset.getDownloadCount(), asset.getLastDownloaded(),
                asset.getVirusScanStatus(), asset.getRemarks(), asset.isDeleted(), asset.getCreatedAt(), asset.getUpdatedAt(),
                asset.getCreatedBy(), asset.getUpdatedBy());
    }
}
