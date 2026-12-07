package com.yashwanth.librarymanagement.modules.backup.engine;

public interface CompressionService {
    byte[] compress(byte[] content);
    byte[] decompress(byte[] content);
}
