package com.yashwanth.librarymanagement.modules.integration.security;

import com.yashwanth.librarymanagement.modules.integration.exception.IntegrationException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class Sha256ApiKeyHashingService implements ApiKeyHashingService {
    private final String pepper;

    public Sha256ApiKeyHashingService(@Value("${library.integration.api-key-pepper:change-this-api-key-pepper}") String pepper) {
        this.pepper = pepper;
    }

    @Override
    public String hash(String apiKey) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest((pepper + ":" + apiKey).getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IntegrationException("Unable to hash API key");
        }
    }
}
