package com.yashwanth.librarymanagement.modules.digitallibrary.storage;

public interface DigitalStorageProviderClient {
    StoredDigitalObject store(String fileName, byte[] content);
    byte[] read(String storagePath);
    void delete(String storagePath);
}
