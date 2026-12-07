package com.yashwanth.librarymanagement.modules.administration.mapper;

import com.yashwanth.librarymanagement.modules.administration.dto.response.ConfigurationResponse;
import com.yashwanth.librarymanagement.modules.administration.dto.response.ConfigurationSummaryResponse;
import com.yashwanth.librarymanagement.modules.administration.entity.SystemConfiguration;
import com.yashwanth.librarymanagement.modules.administration.util.ConfigurationValueProtector;
import org.springframework.stereotype.Component;

@Component
public class SystemConfigurationMapper {
    public ConfigurationResponse toResponse(SystemConfiguration configuration) {
        return new ConfigurationResponse(configuration.getId(), configuration.getConfigurationKey(),
                ConfigurationValueProtector.expose(configuration.getConfigurationValue(), configuration.isEncrypted()),
                configuration.getCategory(), configuration.getDataType(), configuration.getDescription(), configuration.getDefaultValue(),
                configuration.isEditable(), configuration.isEncrypted(), configuration.getValidationRule(), configuration.isDeleted(),
                configuration.getCreatedAt(), configuration.getUpdatedAt(), configuration.getCreatedBy(), configuration.getUpdatedBy());
    }

    public ConfigurationSummaryResponse toSummary(SystemConfiguration configuration) {
        return new ConfigurationSummaryResponse(configuration.getId(), configuration.getConfigurationKey(),
                configuration.getCategory(), configuration.getDataType(), configuration.isEditable(), configuration.isEncrypted(),
                configuration.getUpdatedAt());
    }
}
