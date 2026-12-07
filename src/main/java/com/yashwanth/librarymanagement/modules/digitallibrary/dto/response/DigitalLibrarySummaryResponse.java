package com.yashwanth.librarymanagement.modules.digitallibrary.dto.response;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.AssetType;
import java.util.Map;

public record DigitalLibrarySummaryResponse(long totalResources, Map<AssetType, Long> resourcesByType,
        long totalStorageBytes, long totalBorrows, long activeBorrows, long totalDownloads, long totalCollections,
        long totalLicenses, long activeLicenses) {
}
