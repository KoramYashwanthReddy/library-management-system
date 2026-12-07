package com.yashwanth.librarymanagement.modules.notification.repository;

import com.yashwanth.librarymanagement.modules.notification.entity.NotificationTemplate;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationTemplateRepository extends JpaRepository<NotificationTemplate, UUID> {
    Optional<NotificationTemplate> findFirstByTemplateCodeIgnoreCaseAndActiveTrueAndDeletedFalseOrderByVersionDesc(String templateCode);
}
