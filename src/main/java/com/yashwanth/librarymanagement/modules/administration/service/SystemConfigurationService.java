package com.yashwanth.librarymanagement.modules.administration.service;

import com.yashwanth.librarymanagement.modules.administration.dto.request.CreateConfigurationRequest;
import com.yashwanth.librarymanagement.modules.administration.dto.request.UpdateConfigurationRequest;
import com.yashwanth.librarymanagement.modules.administration.dto.response.ConfigurationResponse;
import com.yashwanth.librarymanagement.modules.administration.dto.response.PagedConfigurationResponse;
import com.yashwanth.librarymanagement.modules.administration.dto.response.SystemInfoResponse;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationCategory;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationDataType;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface SystemConfigurationService {
    ConfigurationResponse create(CreateConfigurationRequest request, String actor);

    PagedConfigurationResponse search(String query, ConfigurationCategory category, ConfigurationDataType dataType,
            Boolean editable, Boolean encrypted, Boolean includeDeleted, Pageable pageable);

    ConfigurationResponse get(UUID id);

    ConfigurationResponse update(UUID id, UpdateConfigurationRequest request, String actor);

    void delete(UUID id, String actor);

    List<ConfigurationResponse> byCategory(ConfigurationCategory category);

    SystemInfoResponse systemInfo();

    void refreshCache();
}
