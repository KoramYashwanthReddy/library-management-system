package com.yashwanth.librarymanagement.modules.integration.repository;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiWebhook;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApiWebhookRepository extends JpaRepository<ApiWebhook, UUID> {
    List<ApiWebhook> findByEnabledTrue();
}
