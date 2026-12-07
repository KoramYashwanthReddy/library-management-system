package com.yashwanth.librarymanagement.modules.backup.util;

public interface ChecksumService {
    String sha256(byte[] content);
}
