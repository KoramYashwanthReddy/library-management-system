package com.yashwanth.librarymanagement.modules.search.service;

import com.yashwanth.librarymanagement.modules.search.dto.request.AdvancedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.dto.request.SavedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.dto.response.SavedSearchResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchAnalyticsResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchHistoryResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchSuggestionResponse;
import com.yashwanth.librarymanagement.modules.search.entity.SearchModule;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface EnterpriseSearchService {
    SearchResponse search(String keyword, SearchModule module, int page, int size, String username);
    SearchResponse advanced(AdvancedSearchRequest request, String username);
    List<SearchSuggestionResponse> suggestions(String prefix);
    Page<SearchHistoryResponse> history(String username, Pageable pageable);
    void clearHistory(String username);
    SavedSearchResponse save(SavedSearchRequest request, String username);
    List<SavedSearchResponse> saved(String username);
    SavedSearchResponse updateSaved(UUID id, SavedSearchRequest request, String username);
    void deleteSaved(UUID id, String username);
    long reindex();
    long reindex(SearchModule module);
    SearchAnalyticsResponse analytics();
}
