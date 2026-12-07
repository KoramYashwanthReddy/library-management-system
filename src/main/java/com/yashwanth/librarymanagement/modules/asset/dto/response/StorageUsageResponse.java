package com.yashwanth.librarymanagement.modules.asset.dto.response;

import com.yashwanth.librarymanagement.modules.asset.entity.StorageProvider;

public record StorageUsageResponse(StorageProvider provider, long totalBytes, long assetCount) {
}
