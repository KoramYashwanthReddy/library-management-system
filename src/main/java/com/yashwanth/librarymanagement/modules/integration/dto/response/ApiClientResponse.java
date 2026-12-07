package com.yashwanth.librarymanagement.modules.integration.dto.response;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiClientStatus;
import java.time.Instant;
import java.util.UUID;

public record ApiClientResponse(UUID id, String clientId, String clientName, String organization, String email,
        String contactPerson, ApiClientStatus status, String description, Instant createdAt, Instant updatedAt) {
}
