package com.yashwanth.librarymanagement.modules.asset.storage;

import com.yashwanth.librarymanagement.modules.asset.entity.StorageProvider;
import com.yashwanth.librarymanagement.modules.asset.exception.StorageException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class LocalAssetStorageProvider implements AssetStorageProvider {
    private final AssetStorageProperties properties;

    @Override
    public StorageProvider provider() {
        return StorageProvider.LOCAL;
    }

    @Override
    public StoredObject store(String storedFileName, byte[] content, String mimeType) {
        try {
            Path root = root();
            Path target = root.resolve(storedFileName).normalize();
            if (!target.startsWith(root)) {
                throw new StorageException("Invalid storage path");
            }
            Files.createDirectories(root);
            Files.write(target, content);
            String path = root.relativize(target).toString().replace('\\', '/');
            return new StoredObject(StorageProvider.LOCAL, path, "/api/v1/assets/download/", "/api/v1/assets/preview/", null);
        } catch (IOException ex) {
            log.error("Storage Failure: local asset write failed", ex);
            throw new StorageException("Unable to store asset");
        }
    }

    @Override
    public byte[] read(String storagePath) {
        try {
            Path root = root();
            Path target = root.resolve(storagePath).normalize();
            if (!target.startsWith(root) || !Files.exists(target)) {
                throw new StorageException("Asset content is unavailable");
            }
            return Files.readAllBytes(target);
        } catch (IOException ex) {
            log.error("Storage Failure: local asset read failed", ex);
            throw new StorageException("Unable to read asset");
        }
    }

    @Override
    public void delete(String storagePath) {
        try {
            Path root = root();
            Path target = root.resolve(storagePath).normalize();
            if (target.startsWith(root)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException ex) {
            log.warn("Storage Failure: local asset delete failed for {}", storagePath, ex);
        }
    }

    private Path root() {
        return properties.localRoot().toAbsolutePath().normalize();
    }
}
