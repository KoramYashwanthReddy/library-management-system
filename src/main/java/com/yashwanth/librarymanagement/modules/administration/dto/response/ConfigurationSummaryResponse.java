package com.yashwanth.librarymanagement.modules.administration.dto.response;

import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationCategory;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationDataType;
import java.time.Instant;
import java.util.UUID;

public record ConfigurationSummaryResponse(
        UUID id,
        String configurationKey,
        ConfigurationCategory category,
        ConfigurationDataType dataType,
        boolean editable,
        boolean encrypted,
        Instant updatedAt) {
}
