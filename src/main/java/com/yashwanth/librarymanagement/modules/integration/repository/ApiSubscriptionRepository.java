package com.yashwanth.librarymanagement.modules.integration.repository;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiSubscription;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiVersion;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApiSubscriptionRepository extends JpaRepository<ApiSubscription, UUID> {
    boolean existsByApiClientIdAndApiVersion(UUID apiClientId, ApiVersion apiVersion);
}
