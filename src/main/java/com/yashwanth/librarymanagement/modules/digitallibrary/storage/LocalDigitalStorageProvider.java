package com.yashwanth.librarymanagement.modules.digitallibrary.storage;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalStorageProvider;
import com.yashwanth.librarymanagement.modules.digitallibrary.exception.DigitalLibraryException;
import com.yashwanth.librarymanagement.modules.digitallibrary.util.DigitalChecksumService;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class LocalDigitalStorageProvider implements DigitalStorageProviderClient {
    private final DigitalChecksumService checksumService;

    @Value("${library.digital-library.storage.local-root:./data/digital-library}")
    private String rootPath;

    @Override
    public StoredDigitalObject store(String fileName, byte[] content) {
        try {
            Path root = root();
            Files.createDirectories(root);
            Path target = root.resolve(fileName).normalize();
            if (!target.startsWith(root)) {
                throw new DigitalLibraryException("Invalid digital storage path");
            }
            Files.write(target, content, StandardOpenOption.CREATE_NEW);
            return new StoredDigitalObject(fileName, target.toString(), content.length, checksumService.sha256(content),
                    DigitalStorageProvider.LOCAL);
        } catch (IOException ex) {
            throw new DigitalLibraryException("Unable to store digital resource");
        }
    }

    @Override
    public byte[] read(String storagePath) {
        try {
            Path target = Path.of(storagePath).toAbsolutePath().normalize();
            if (!target.startsWith(root()) || !Files.exists(target)) {
                throw new DigitalLibraryException("Digital resource not found");
            }
            return Files.readAllBytes(target);
        } catch (IOException ex) {
            throw new DigitalLibraryException("Unable to read digital resource");
        }
    }

    @Override
    public void delete(String storagePath) {
        throw new DigitalLibraryException("Digital assets cannot be permanently deleted");
    }

    private Path root() {
        return Path.of(rootPath).toAbsolutePath().normalize();
    }
}
