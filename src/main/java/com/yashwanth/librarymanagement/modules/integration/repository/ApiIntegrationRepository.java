package com.yashwanth.librarymanagement.modules.integration.repository;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiIntegration;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApiIntegrationRepository extends JpaRepository<ApiIntegration, UUID> {
}
