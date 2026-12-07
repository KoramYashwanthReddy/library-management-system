package com.yashwanth.librarymanagement.modules.search.repository;

import com.yashwanth.librarymanagement.modules.search.entity.SearchIndex;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SearchIndexRepository extends JpaRepository<SearchIndex, UUID> {
    Optional<SearchIndex> findByEntityTypeAndEntityId(String entityType, String entityId);
    long countByEntityType(String entityType);
    void deleteByEntityType(String entityType);
}
