package com.yashwanth.librarymanagement.modules.search.repository;

import com.yashwanth.librarymanagement.modules.search.entity.GlobalSearchPreference;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GlobalSearchPreferenceRepository extends JpaRepository<GlobalSearchPreference, UUID> {
    Optional<GlobalSearchPreference> findByUsername(String username);
}
