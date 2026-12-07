package com.yashwanth.librarymanagement.modules.integration.service;

import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateApiClientRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateApiKeyRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.request.UpdateApiClientRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiClientResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiKeyResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.PagedApiClientResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface ApiPlatformService {
    ApiClientResponse createClient(CreateApiClientRequest request, String actor);
    PagedApiClientResponse clients(String query, Pageable pageable);
    ApiClientResponse updateClient(UUID id, UpdateApiClientRequest request, String actor);
    void deleteClient(UUID id, String actor);
    ApiKeyResponse createKey(CreateApiKeyRequest request, String actor);
    ApiKeyResponse rotateKey(UUID id, String actor);
    ApiKeyResponse revokeKey(UUID id, String actor);
    List<ApiKeyResponse> keys();
}
