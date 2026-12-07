package com.yashwanth.librarymanagement.modules.backup.engine;

public interface EncryptionService {
    byte[] encrypt(byte[] content);
    byte[] decrypt(byte[] content);
}
