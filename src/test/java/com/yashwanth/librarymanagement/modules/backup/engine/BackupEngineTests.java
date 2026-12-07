package com.yashwanth.librarymanagement.modules.backup.engine;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;

class BackupEngineTests {
    @Test
    void aesGcmEncryptionRoundTripRestoresOriginalContent() {
        EncryptionService encryptionService = new AesGcmEncryptionService("unit-test-backup-key");
        byte[] source = "enterprise-backup-content".getBytes(StandardCharsets.UTF_8);

        byte[] encrypted = encryptionService.encrypt(source);

        assertNotEquals(new String(source, StandardCharsets.UTF_8), new String(encrypted, StandardCharsets.UTF_8));
        assertArrayEquals(source, encryptionService.decrypt(encrypted));
    }

    @Test
    void gzipCompressionRoundTripRestoresOriginalContent() {
        CompressionService compressionService = new GzipCompressionService();
        byte[] source = "repeatable database backup manifest content".repeat(20).getBytes(StandardCharsets.UTF_8);

        byte[] compressed = compressionService.compress(source);

        assertArrayEquals(source, compressionService.decompress(compressed));
    }
}
