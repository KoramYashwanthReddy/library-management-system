package com.yashwanth.librarymanagement.modules.asset.dto.response;

import java.util.Base64;
import java.util.UUID;

public record AssetDownloadResponse(
        UUID id,
        String fileName,
        String mimeType,
        long fileSize,
        String contentBase64) {
    public static AssetDownloadResponse of(UUID id, String fileName, String mimeType, byte[] content) {
        return new AssetDownloadResponse(id, fileName, mimeType, content.length, Base64.getEncoder().encodeToString(content));
    }
}
