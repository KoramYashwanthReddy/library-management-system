package com.yashwanth.librarymanagement.modules.search.repository;

import com.yashwanth.librarymanagement.modules.search.entity.SavedSearch;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SavedSearchRepository extends JpaRepository<SavedSearch, UUID> {
    List<SavedSearch> findByUsernameOrderByUpdatedAtDesc(String username);
}
