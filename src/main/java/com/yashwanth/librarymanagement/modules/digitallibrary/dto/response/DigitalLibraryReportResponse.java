package com.yashwanth.librarymanagement.modules.digitallibrary.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record DigitalLibraryReportResponse(
        long totalResources,
        long activeResources,
        long draftResources,
        long archivedResources,
        long suspendedResources,
        long totalStorageBytes,
        long totalBorrows,
        long activeBorrows,
        long totalDownloads,
        long totalCollections,
        long totalLicenses,
        long activeLicenses,
        Map<String, Long> resourcesByType,
        Map<String, Long> resourcesByStatus,
        Map<String, Long> resourcesByVisibility,
        Map<String, Long> resourcesByFormat,
        List<DigitalLibraryReportAsset> recentResources,
        Instant generatedAt) {
    public record DigitalLibraryReportAsset(
            String assetCode,
            String title,
            String assetType,
            String fileFormat,
            String visibility,
            String status,
            long fileSize,
            Instant createdAt,
            Instant updatedAt) {}
}
