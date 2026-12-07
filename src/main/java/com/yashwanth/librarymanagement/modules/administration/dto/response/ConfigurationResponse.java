package com.yashwanth.librarymanagement.modules.administration.dto.response;

import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationCategory;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationDataType;
import java.time.Instant;
import java.util.UUID;

public record ConfigurationResponse(
        UUID id,
        String configurationKey,
        String configurationValue,
        ConfigurationCategory category,
        ConfigurationDataType dataType,
        String description,
        String defaultValue,
        boolean editable,
        boolean encrypted,
        String validationRule,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {
}
