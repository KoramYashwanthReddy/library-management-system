package com.yashwanth.librarymanagement.modules.backup.engine;

public record BackupArtifact(byte[] rawContent, byte[] storedContent, String checksum, double compressionRatio) {
}
