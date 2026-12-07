package com.yashwanth.librarymanagement.modules.asset.storage;

import java.nio.file.Path;
import java.util.Set;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "library.assets")
public record AssetStorageProperties(
        Path localRoot,
        long maxFileSizeBytes,
        Set<String> allowedExtensions,
        Set<String> allowedMimeTypes) {
    public AssetStorageProperties {
        localRoot = localRoot == null ? Path.of("target", "assets") : localRoot;
        maxFileSizeBytes = maxFileSizeBytes <= 0 ? 50L * 1024L * 1024L : maxFileSizeBytes;
        allowedExtensions = allowedExtensions == null || allowedExtensions.isEmpty()
                ? Set.of("pdf", "epub", "jpg", "jpeg", "png", "webp", "txt", "csv", "doc", "docx")
                : allowedExtensions;
        allowedMimeTypes = allowedMimeTypes == null || allowedMimeTypes.isEmpty()
                ? Set.of("application/pdf", "application/epub+zip", "image/jpeg", "image/png", "image/webp", "text/plain",
                "text/csv", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
                : allowedMimeTypes;
    }
}
