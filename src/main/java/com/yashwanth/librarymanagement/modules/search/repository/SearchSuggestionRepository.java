package com.yashwanth.librarymanagement.modules.search.repository;

import com.yashwanth.librarymanagement.modules.search.entity.SearchSuggestion;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SearchSuggestionRepository extends JpaRepository<SearchSuggestion, UUID> {
    Optional<SearchSuggestion> findByKeywordIgnoreCase(String keyword);
    List<SearchSuggestion> findByEnabledTrueAndKeywordStartingWithIgnoreCaseOrderByPopularityDesc(String prefix, Pageable pageable);
}
