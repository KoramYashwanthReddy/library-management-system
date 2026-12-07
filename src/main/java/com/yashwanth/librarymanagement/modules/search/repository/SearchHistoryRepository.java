package com.yashwanth.librarymanagement.modules.search.repository;

import com.yashwanth.librarymanagement.modules.search.entity.SearchHistory;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SearchHistoryRepository extends JpaRepository<SearchHistory, UUID> {
    Page<SearchHistory> findByUsernameOrderBySearchedAtDesc(String username, Pageable pageable);
    void deleteByUsername(String username);
    long countByResultCount(long resultCount);

    @Query("select coalesce(avg(h.executionTime),0) from SearchHistory h")
    double averageResponseTime();

    @Query("select h.keyword, count(h) from SearchHistory h group by h.keyword order by count(h) desc")
    java.util.List<Object[]> topKeywords(Pageable pageable);

    @Query("select h.module, count(h) from SearchHistory h group by h.module order by count(h) desc")
    java.util.List<Object[]> topModules(Pageable pageable);
}
