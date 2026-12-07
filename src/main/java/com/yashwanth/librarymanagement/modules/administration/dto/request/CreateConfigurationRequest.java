package com.yashwanth.librarymanagement.modules.administration.dto.request;

import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationCategory;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationDataType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateConfigurationRequest(
        @NotBlank @Size(max = 160) String configurationKey,
        @NotBlank @Size(max = 4_000) String configurationValue,
        @NotNull ConfigurationCategory category,
        @NotNull ConfigurationDataType dataType,
        @Size(max = 1_000) String description,
        @Size(max = 4_000) String defaultValue,
        Boolean editable,
        Boolean encrypted,
        @Size(max = 1_000) String validationRule) {
}
