package com.yashwanth.librarymanagement.modules.integration.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import org.junit.jupiter.api.Test;

class ApiKeyHashingServiceTests {
    @Test
    void apiKeyHashingIsDeterministicAndDoesNotStorePlainText() {
        ApiKeyHashingService hashingService = new Sha256ApiKeyHashingService("pepper");

        String first = hashingService.hash("lms_secret");
        String second = hashingService.hash("lms_secret");

        assertEquals(first, second);
        assertNotEquals("lms_secret", first);
    }
}
