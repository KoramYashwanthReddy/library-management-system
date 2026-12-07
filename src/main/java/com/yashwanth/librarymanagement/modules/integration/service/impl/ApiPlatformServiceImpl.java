package com.yashwanth.librarymanagement.modules.integration.service.impl;

import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateApiClientRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.request.CreateApiKeyRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.request.UpdateApiClientRequest;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiClientResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.ApiKeyResponse;
import com.yashwanth.librarymanagement.modules.integration.dto.response.PagedApiClientResponse;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiAuditLog;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiClient;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiClientStatus;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiKey;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiKeyStatus;
import com.yashwanth.librarymanagement.modules.integration.entity.ApiRateLimit;
import com.yashwanth.librarymanagement.modules.integration.exception.ApiClientNotFoundException;
import com.yashwanth.librarymanagement.modules.integration.exception.IntegrationException;
import com.yashwanth.librarymanagement.modules.integration.mapper.IntegrationMapper;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiAuditLogRepository;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiClientRepository;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiKeyRepository;
import com.yashwanth.librarymanagement.modules.integration.repository.ApiRateLimitRepository;
import com.yashwanth.librarymanagement.modules.integration.security.ApiKeyHashingService;
import com.yashwanth.librarymanagement.modules.integration.service.ApiPlatformService;
import com.yashwanth.librarymanagement.modules.integration.util.ApiKeyGenerator;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ApiPlatformServiceImpl implements ApiPlatformService {
    private final ApiClientRepository clientRepository;
    private final ApiKeyRepository keyRepository;
    private final ApiRateLimitRepository rateLimitRepository;
    private final ApiAuditLogRepository auditLogRepository;
    private final ApiKeyHashingService hashingService;
    private final IntegrationMapper mapper;

    @Override
    public ApiClientResponse createClient(CreateApiClientRequest request, String actor) {
        String clientId = uniqueClientId(request.organization());
        ApiClient client = clientRepository.save(ApiClient.builder().clientId(clientId).clientName(request.clientName())
                .organization(request.organization()).email(request.email()).contactPerson(request.contactPerson())
                .status(ApiClientStatus.ACTIVE).description(request.description()).build());
        rateLimitRepository.save(ApiRateLimit.builder().apiClient(client).requestsPerMinute(100).requestsPerHour(1_000)
                .requestsPerDay(10_000).enabled(true).build());
        audit("API_CLIENT_CREATED", actor, "ApiClient", client.getId().toString(), client.getClientId());
        return mapper.toResponse(client);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedApiClientResponse clients(String query, Pageable pageable) {
        var page = clientRepository.findAll((root, cq, cb) -> {
            if (query == null || query.isBlank()) {
                return cb.conjunction();
            }
            String like = "%" + query.toLowerCase() + "%";
            return cb.or(cb.like(cb.lower(root.get("clientId")), like), cb.like(cb.lower(root.get("clientName")), like),
                    cb.like(cb.lower(root.get("organization")), like));
        }, pageable);
        return new PagedApiClientResponse(page.getContent().stream().map(mapper::toResponse).toList(), page.getNumber(),
                page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }

    @Override
    public ApiClientResponse updateClient(UUID id, UpdateApiClientRequest request, String actor) {
        ApiClient client = findClient(id);
        client.setClientName(request.clientName());
        client.setOrganization(request.organization());
        client.setEmail(request.email());
        client.setContactPerson(request.contactPerson());
        client.setStatus(request.status());
        client.setDescription(request.description());
        audit("API_CLIENT_UPDATED", actor, "ApiClient", id.toString(), client.getClientId());
        return mapper.toResponse(client);
    }

    @Override
    public void deleteClient(UUID id, String actor) {
        ApiClient client = findClient(id);
        client.setStatus(ApiClientStatus.REVOKED);
        audit("API_CLIENT_REVOKED", actor, "ApiClient", id.toString(), client.getClientId());
    }

    @Override
    public ApiKeyResponse createKey(CreateApiKeyRequest request, String actor) {
        ApiClient client = findClient(request.apiClientId());
        String plainText = ApiKeyGenerator.generate();
        String hash = hashingService.hash(plainText);
        if (keyRepository.existsByApiKey(hash)) {
            throw new IntegrationException("Duplicate API key generated");
        }
        ApiKey key = keyRepository.save(ApiKey.builder().apiClient(client).keyName(request.keyName()).apiKey(hash)
                .keyPrefix(ApiKeyGenerator.prefix(plainText)).expiresAt(request.expiresAt()).status(ApiKeyStatus.ACTIVE).build());
        audit("API_KEY_GENERATED", actor, "ApiKey", key.getId().toString(), key.getKeyPrefix());
        return mapper.toResponse(key, plainText);
    }

    @Override
    public ApiKeyResponse rotateKey(UUID id, String actor) {
        ApiKey key = keyRepository.findById(id).orElseThrow(() -> new ApiClientNotFoundException("API key not found"));
        String plainText = ApiKeyGenerator.generate();
        key.setApiKey(hashingService.hash(plainText));
        key.setKeyPrefix(ApiKeyGenerator.prefix(plainText));
        key.setStatus(ApiKeyStatus.ACTIVE);
        audit("API_KEY_ROTATED", actor, "ApiKey", id.toString(), key.getKeyPrefix());
        return mapper.toResponse(key, plainText);
    }

    @Override
    public ApiKeyResponse revokeKey(UUID id, String actor) {
        ApiKey key = keyRepository.findById(id).orElseThrow(() -> new ApiClientNotFoundException("API key not found"));
        key.setStatus(ApiKeyStatus.REVOKED);
        audit("API_KEY_REVOKED", actor, "ApiKey", id.toString(), key.getKeyPrefix());
        return mapper.toResponse(key, null);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApiKeyResponse> keys() {
        return keyRepository.findAll().stream().map(key -> mapper.toResponse(key, null)).toList();
    }

    private ApiClient findClient(UUID id) {
        return clientRepository.findById(id).orElseThrow(() -> new ApiClientNotFoundException("API client not found"));
    }

    private String uniqueClientId(String organization) {
        String base = organization.replaceAll("[^A-Za-z0-9]", "").toLowerCase();
        base = base.isBlank() ? "client" : base;
        String clientId;
        do {
            clientId = base + "-" + UUID.randomUUID().toString().substring(0, 8);
        } while (clientRepository.existsByClientIdIgnoreCase(clientId));
        return clientId;
    }

    private void audit(String action, String actor, String resource, String resourceId, String details) {
        auditLogRepository.save(ApiAuditLog.builder().action(action).performedBy(actor).resource(resource)
                .resourceId(resourceId).details(details).build());
    }
}
