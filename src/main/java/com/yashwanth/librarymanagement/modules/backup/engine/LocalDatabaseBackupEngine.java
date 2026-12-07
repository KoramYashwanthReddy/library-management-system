package com.yashwanth.librarymanagement.modules.backup.engine;

import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import com.yashwanth.librarymanagement.modules.backup.util.ChecksumService;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LocalDatabaseBackupEngine implements BackupEngine {
    private final DataSource dataSource;
    private final Environment environment;
    private final CompressionService compressionService;
    private final EncryptionService encryptionService;
    private final ChecksumService checksumService;

    @Override
    public BackupArtifact create(BackupType backupType) {
        byte[] raw = manifest(backupType).getBytes(StandardCharsets.UTF_8);
        byte[] compressed = compressionService.compress(raw);
        byte[] encrypted = encryptionService.encrypt(compressed);
        double ratio = raw.length == 0 ? 0 : (double) compressed.length / (double) raw.length;
        return new BackupArtifact(raw, encrypted, checksumService.sha256(encrypted), ratio);
    }

    @Override
    public byte[] restorePayload(byte[] storedContent) {
        return compressionService.decompress(encryptionService.decrypt(storedContent));
    }

    private String manifest(BackupType backupType) {
        return """
                {"backupType":"%s","createdAt":"%s","databaseProduct":"%s","activeProfiles":"%s"}
                """.formatted(backupType, Instant.now(), databaseProduct(), String.join(",", environment.getActiveProfiles()));
    }

    private String databaseProduct() {
        try (var connection = dataSource.getConnection()) {
            return connection.getMetaData().getDatabaseProductName() + " " + connection.getMetaData().getDatabaseProductVersion();
        } catch (Exception ex) {
            return "UNKNOWN";
        }
    }
}
