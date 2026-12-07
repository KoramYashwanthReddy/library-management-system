package com.yashwanth.librarymanagement.modules.integration.security;

public interface ApiKeyHashingService {
    String hash(String apiKey);
}
