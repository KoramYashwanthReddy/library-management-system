package com.yashwanth.librarymanagement.modules.digitallibrary.dto.response;

import java.util.UUID;

public record DigitalAccessResponse(UUID digitalAssetId, String fileName, String contentType, String accessUrl,
        String drmToken, byte[] content) {
}
