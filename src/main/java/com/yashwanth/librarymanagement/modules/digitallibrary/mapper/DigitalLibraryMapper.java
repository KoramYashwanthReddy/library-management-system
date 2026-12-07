package com.yashwanth.librarymanagement.modules.digitallibrary.mapper;

import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalAssetResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalBorrowResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalBorrow;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLibraryAsset;
import org.springframework.stereotype.Component;

@Component
public class DigitalLibraryMapper {
    public DigitalAssetResponse toResponse(DigitalLibraryAsset asset) {
        return new DigitalAssetResponse(asset.getId(), asset.getAssetCode(), asset.getTitle(), asset.getSubtitle(),
                asset.getDescription(), asset.getIsbn(), asset.getAssetType(), asset.getFileFormat(), asset.getLanguage(),
                asset.getFileSize(), asset.getPageCount(), asset.getDuration(), asset.getThumbnailUrl(), asset.getPreviewUrl(),
                asset.getStorageProvider(), asset.getStoragePath(), asset.getChecksum(), asset.getVersion(), asset.getStatus(),
                asset.getVisibility(), asset.getCreatedAt(), asset.getUpdatedAt());
    }

    public DigitalBorrowResponse toResponse(DigitalBorrow borrow) {
        return new DigitalBorrowResponse(borrow.getId(), borrow.getMember().getId(), borrow.getDigitalAsset().getId(),
                borrow.getBorrowDate(), borrow.getExpiryDate(), borrow.getStatus(), borrow.getDownloadCount(),
                borrow.getLastAccessed());
    }
}
