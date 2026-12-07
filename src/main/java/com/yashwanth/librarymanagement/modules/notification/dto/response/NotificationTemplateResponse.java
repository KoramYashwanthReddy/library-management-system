package com.yashwanth.librarymanagement.modules.notification.dto.response;

import com.yashwanth.librarymanagement.common.enums.Language;
import java.time.Instant;
import java.util.UUID;

public record NotificationTemplateResponse(
        UUID id,
        String templateCode,
        String templateName,
        String subject,
        String body,
        String variables,
        Language language,
        boolean active,
        int version,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt) {}
