package com.yashwanth.librarymanagement.modules.backup.storage;

import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;
import com.yashwanth.librarymanagement.modules.backup.exception.BackupException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class LocalBackupStorageProvider implements BackupStorageProvider {
    private final Path root;

    public LocalBackupStorageProvider(@Value("${library.backup.storage.local-path:./data/backups}") String root) {
        this.root = Path.of(root).toAbsolutePath().normalize();
    }

    @Override
    public StoredBackup store(String fileName, byte[] content) {
        try {
            Files.createDirectories(root);
            Path target = root.resolve(fileName).normalize();
            if (!target.startsWith(root)) {
                throw new BackupException("Invalid backup storage path");
            }
            Files.write(target, content, StandardOpenOption.CREATE_NEW);
            return new StoredBackup(fileName, target.toString(), content.length, StorageProvider.LOCAL);
        } catch (IOException ex) {
            throw new BackupException("Unable to store backup file");
        }
    }

    @Override
    public byte[] read(String filePath) {
        try {
            Path target = Path.of(filePath).toAbsolutePath().normalize();
            if (!target.startsWith(root) || !Files.exists(target)) {
                throw new BackupException("Backup file does not exist");
            }
            return Files.readAllBytes(target);
        } catch (IOException ex) {
            throw new BackupException("Unable to read backup file");
        }
    }

    @Override
    public void delete(String filePath) {
        try {
            Path target = Path.of(filePath).toAbsolutePath().normalize();
            if (target.startsWith(root)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException ex) {
            throw new BackupException("Unable to delete backup file");
        }
    }
}
