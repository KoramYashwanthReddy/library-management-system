package com.yashwanth.librarymanagement.modules.administration.service.impl;

import com.yashwanth.librarymanagement.modules.administration.cache.AdministrationCacheNames;
import com.yashwanth.librarymanagement.modules.administration.dto.request.CreateConfigurationRequest;
import com.yashwanth.librarymanagement.modules.administration.dto.request.UpdateConfigurationRequest;
import com.yashwanth.librarymanagement.modules.administration.dto.response.ConfigurationResponse;
import com.yashwanth.librarymanagement.modules.administration.dto.response.PagedConfigurationResponse;
import com.yashwanth.librarymanagement.modules.administration.dto.response.SystemInfoResponse;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationCategory;
import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationDataType;
import com.yashwanth.librarymanagement.modules.administration.entity.SystemConfiguration;
import com.yashwanth.librarymanagement.modules.administration.exception.CacheRefreshException;
import com.yashwanth.librarymanagement.modules.administration.exception.ConfigurationNotFoundException;
import com.yashwanth.librarymanagement.modules.administration.exception.DuplicateConfigurationKeyException;
import com.yashwanth.librarymanagement.modules.administration.mapper.SystemConfigurationMapper;
import com.yashwanth.librarymanagement.modules.administration.repository.SystemConfigurationRepository;
import com.yashwanth.librarymanagement.modules.administration.service.SystemConfigurationService;
import com.yashwanth.librarymanagement.modules.administration.specification.SystemConfigurationSpecifications;
import com.yashwanth.librarymanagement.modules.administration.util.ConfigurationKeyNormalizer;
import com.yashwanth.librarymanagement.modules.administration.util.ConfigurationValueProtector;
import com.yashwanth.librarymanagement.modules.administration.validator.SystemConfigurationValidator;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.SpringBootVersion;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.core.env.Environment;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class SystemConfigurationServiceImpl implements SystemConfigurationService {
    private final SystemConfigurationRepository repository;
    private final SystemConfigurationMapper mapper;
    private final SystemConfigurationValidator validator;
    private final CacheManager cacheManager;
    private final Environment environment;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    @CacheEvict(cacheNames = {AdministrationCacheNames.CONFIGURATION_BY_KEY, AdministrationCacheNames.CONFIGURATION_BY_CATEGORY,
            AdministrationCacheNames.SYSTEM_INFO}, allEntries = true)
    public ConfigurationResponse create(CreateConfigurationRequest request, String actor) {
        String key = ConfigurationKeyNormalizer.normalize(request.configurationKey());
        validator.validateKey(key);
        validator.validateValue(request.configurationValue(), request.dataType(), request.validationRule());
        if (repository.existsByConfigurationKeyIgnoreCaseAndDeletedFalse(key)) {
            throw new DuplicateConfigurationKeyException(key);
        }
        SystemConfiguration configuration = SystemConfiguration.builder()
                .configurationKey(key)
                .configurationValue(ConfigurationValueProtector.protect(request.configurationValue(), Boolean.TRUE.equals(request.encrypted())))
                .category(request.category())
                .dataType(request.dataType())
                .description(request.description())
                .defaultValue(request.defaultValue())
                .editable(request.editable() == null || request.editable())
                .encrypted(Boolean.TRUE.equals(request.encrypted()))
                .validationRule(request.validationRule())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        SystemConfiguration saved = repository.save(configuration);
        log.info("Configuration Created: key={} category={} actor={}", saved.getConfigurationKey(), saved.getCategory(), actor);
        if (isFeatureFlag(saved)) {
            log.info("Feature Flag Changed: key={} actor={}", saved.getConfigurationKey(), actor);
        }
        publishConfigurationAudit("CONFIGURATION_CREATED", saved, null, snapshot(saved), actor);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedConfigurationResponse search(String query, ConfigurationCategory category, ConfigurationDataType dataType,
            Boolean editable, Boolean encrypted, Boolean includeDeleted, Pageable pageable) {
        var page = repository.findAll(SystemConfigurationSpecifications.search(query, category, dataType, editable, encrypted,
                includeDeleted), pageable);
        return new PagedConfigurationResponse(page.getContent().stream().map(mapper::toSummary).toList(),
                page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public ConfigurationResponse get(UUID id) {
        return mapper.toResponse(findActive(id));
    }

    @Override
    @Transactional
    @CacheEvict(cacheNames = {AdministrationCacheNames.CONFIGURATION_BY_KEY, AdministrationCacheNames.CONFIGURATION_BY_CATEGORY,
            AdministrationCacheNames.SYSTEM_INFO}, allEntries = true)
    public ConfigurationResponse update(UUID id, UpdateConfigurationRequest request, String actor) {
        SystemConfiguration configuration = findActive(id);
        validator.validateEditable(request.editable() == null || request.editable(), configuration.isEditable());
        validator.validateValue(request.configurationValue(), request.dataType(), request.validationRule());
        boolean featureFlag = isFeatureFlag(configuration);
        String oldValue = snapshot(configuration);
        configuration.setConfigurationValue(ConfigurationValueProtector.protect(request.configurationValue(), Boolean.TRUE.equals(request.encrypted())));
        configuration.setCategory(request.category());
        configuration.setDataType(request.dataType());
        configuration.setDescription(request.description());
        configuration.setDefaultValue(request.defaultValue());
        configuration.setEditable(request.editable() == null || request.editable());
        configuration.setEncrypted(Boolean.TRUE.equals(request.encrypted()));
        configuration.setValidationRule(request.validationRule());
        configuration.setUpdatedBy(actor);
        SystemConfiguration saved = repository.save(configuration);
        log.info("Configuration Updated: key={} category={} actor={}", saved.getConfigurationKey(), saved.getCategory(), actor);
        if (featureFlag || isFeatureFlag(saved)) {
            log.info("Feature Flag Changed: key={} actor={}", saved.getConfigurationKey(), actor);
        }
        publishConfigurationAudit("CONFIGURATION_UPDATED", saved, oldValue, snapshot(saved), actor);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional
    @CacheEvict(cacheNames = {AdministrationCacheNames.CONFIGURATION_BY_KEY, AdministrationCacheNames.CONFIGURATION_BY_CATEGORY,
            AdministrationCacheNames.SYSTEM_INFO}, allEntries = true)
    public void delete(UUID id, String actor) {
        SystemConfiguration configuration = findActive(id);
        validator.validateEditable(configuration.isEditable(), configuration.isEditable());
        configuration.setDeleted(true);
        configuration.setUpdatedBy(actor);
        repository.save(configuration);
        log.info("Configuration Deleted: key={} actor={}", configuration.getConfigurationKey(), actor);
        publishConfigurationAudit("CONFIGURATION_DELETED", configuration, snapshot(configuration), "{\"deleted\":true}", actor);
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(cacheNames = AdministrationCacheNames.CONFIGURATION_BY_CATEGORY, key = "#category")
    public List<ConfigurationResponse> byCategory(ConfigurationCategory category) {
        return repository.findByCategoryAndDeletedFalseOrderByConfigurationKeyAsc(category).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(cacheNames = AdministrationCacheNames.SYSTEM_INFO)
    public SystemInfoResponse systemInfo() {
        Runtime runtime = Runtime.getRuntime();
        return new SystemInfoResponse("library-management-system", "0.0.1-SNAPSHOT", System.getProperty("java.version"),
                SpringBootVersion.getVersion(), String.join(",", environment.getActiveProfiles()), System.getProperty("os.name"),
                runtime.availableProcessors(), runtime.maxMemory(), runtime.totalMemory(), runtime.freeMemory(), Instant.now(),
                Map.of("springCloudConfigReady", "true", "vaultReady", "true", "redisCacheReady", "true",
                        "dynamicReloadReady", "true", "multiTenantReady", "true"));
    }

    @Override
    public void refreshCache() {
        try {
            List.of(AdministrationCacheNames.CONFIGURATION_BY_KEY, AdministrationCacheNames.CONFIGURATION_BY_CATEGORY,
                    AdministrationCacheNames.SYSTEM_INFO).forEach(name -> {
                        var cache = cacheManager.getCache(name);
                        if (cache != null) {
                            cache.clear();
                        }
                    });
            log.info("Cache Refreshed: administration configuration caches");
        } catch (RuntimeException ex) {
            throw new CacheRefreshException("Unable to refresh administration configuration cache");
        }
    }

    private SystemConfiguration findActive(UUID id) {
        return repository.findById(id).filter(configuration -> !configuration.isDeleted())
                .orElseThrow(() -> new ConfigurationNotFoundException(id));
    }

    private boolean isFeatureFlag(SystemConfiguration configuration) {
        return configuration.getDataType() == ConfigurationDataType.BOOLEAN
                && (configuration.getConfigurationKey().startsWith("feature.")
                || configuration.getConfigurationKey().startsWith("features."));
    }

    private void publishConfigurationAudit(String action, SystemConfiguration configuration, String oldValue, String newValue, String actor) {
        eventPublisher.publishEvent(AuditEvent.builder()
                .eventType(AuditEventType.CONFIGURATION_CHANGED)
                .action(action)
                .moduleName("ADMINISTRATION")
                .entityName("SystemConfiguration")
                .entityId(configuration.getId().toString())
                .oldValue(oldValue)
                .newValue(newValue)
                .performedBy(actor)
                .username(actor)
                .severity(isFeatureFlag(configuration) ? AuditSeverity.HIGH : AuditSeverity.MEDIUM)
                .remarks("System configuration changed")
                .build());
    }

    private String snapshot(SystemConfiguration configuration) {
        return "{\"key\":\"" + configuration.getConfigurationKey() + "\",\"category\":\"" + configuration.getCategory()
                + "\",\"dataType\":\"" + configuration.getDataType() + "\",\"editable\":" + configuration.isEditable()
                + ",\"encrypted\":" + configuration.isEncrypted() + "}";
    }
}
