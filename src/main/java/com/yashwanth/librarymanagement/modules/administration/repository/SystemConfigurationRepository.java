package com.yashwanth.librarymanagement.modules.administration.repository;

import com.yashwanth.librarymanagement.modules.administration.entity.ConfigurationCategory;
import com.yashwanth.librarymanagement.modules.administration.entity.SystemConfiguration;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface SystemConfigurationRepository extends JpaRepository<SystemConfiguration, UUID>,
        JpaSpecificationExecutor<SystemConfiguration> {
    boolean existsByConfigurationKeyIgnoreCaseAndDeletedFalse(String configurationKey);

    Optional<SystemConfiguration> findByConfigurationKeyIgnoreCaseAndDeletedFalse(String configurationKey);

    List<SystemConfiguration> findByCategoryAndDeletedFalseOrderByConfigurationKeyAsc(ConfigurationCategory category);
}
