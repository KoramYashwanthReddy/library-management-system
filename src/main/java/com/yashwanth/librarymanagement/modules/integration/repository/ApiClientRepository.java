package com.yashwanth.librarymanagement.modules.integration.repository;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiClient;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ApiClientRepository extends JpaRepository<ApiClient, UUID>, JpaSpecificationExecutor<ApiClient> {
    boolean existsByClientIdIgnoreCase(String clientId);
    Optional<ApiClient> findByClientIdIgnoreCase(String clientId);
}
