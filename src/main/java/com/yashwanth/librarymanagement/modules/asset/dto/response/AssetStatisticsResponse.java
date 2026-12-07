package com.yashwanth.librarymanagement.modules.asset.dto.response;

import java.util.List;

public record AssetStatisticsResponse(
        long totalAssets,
        long totalStorageUsed,
        long totalDownloads,
        List<Metric> assetsByCategory,
        List<Metric> assetsByType,
        List<AssetResponse> mostDownloadedFiles,
        List<AssetResponse> largestFiles,
        List<Metric> storageGrowth) {
    public record Metric(String key, long value) {
    }
}
