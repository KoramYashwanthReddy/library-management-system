package com.yashwanth.librarymanagement.modules.integration.repository;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiRateLimit;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApiRateLimitRepository extends JpaRepository<ApiRateLimit, UUID> {
    Optional<ApiRateLimit> findByApiClientId(UUID apiClientId);
}
