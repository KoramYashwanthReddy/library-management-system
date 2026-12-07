package com.yashwanth.librarymanagement.modules.search.mapper;

import com.yashwanth.librarymanagement.modules.search.dto.response.SavedSearchResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchHistoryResponse;
import com.yashwanth.librarymanagement.modules.search.entity.SavedSearch;
import com.yashwanth.librarymanagement.modules.search.entity.SearchHistory;
import org.springframework.stereotype.Component;

@Component
public class SearchMapper {
    public SavedSearchResponse toResponse(SavedSearch savedSearch) {
        return new SavedSearchResponse(savedSearch.getId(), savedSearch.getUsername(), savedSearch.getSearchName(),
                savedSearch.getSearchQuery(), savedSearch.getSearchFilters(), savedSearch.isDefaultSearch(),
                savedSearch.getCreatedAt(), savedSearch.getUpdatedAt());
    }

    public SearchHistoryResponse toResponse(SearchHistory history) {
        return new SearchHistoryResponse(history.getId(), history.getUsername(), history.getKeyword(), history.getModule(),
                history.getFilters(), history.getSearchedAt(), history.getExecutionTime(), history.getResultCount());
    }
}
