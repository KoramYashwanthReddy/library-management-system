package com.yashwanth.librarymanagement.modules.integration.repository;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiKey;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiKeyStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApiKeyRepository extends JpaRepository<ApiKey, UUID> {
    boolean existsByApiKey(String apiKey);
    Optional<ApiKey> findByApiKeyAndStatus(String apiKey, ApiKeyStatus status);
    List<ApiKey> findByStatus(ApiKeyStatus status);
}
