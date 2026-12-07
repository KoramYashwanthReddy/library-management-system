package com.yashwanth.librarymanagement.modules.search.service.impl;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.search.dto.request.AdvancedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.dto.request.SavedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.dto.response.SavedSearchResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchAnalyticsResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchHistoryResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchResultItem;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchSuggestionResponse;
import com.yashwanth.librarymanagement.modules.search.engine.SearchEngine;
import com.yashwanth.librarymanagement.modules.search.entity.SavedSearch;
import com.yashwanth.librarymanagement.modules.search.entity.SearchHistory;
import com.yashwanth.librarymanagement.modules.search.entity.SearchModule;
import com.yashwanth.librarymanagement.modules.search.entity.SearchOperator;
import com.yashwanth.librarymanagement.modules.search.entity.SearchSort;
import com.yashwanth.librarymanagement.modules.search.entity.SearchSuggestion;
import com.yashwanth.librarymanagement.modules.search.exception.SearchException;
import com.yashwanth.librarymanagement.modules.search.mapper.SearchMapper;
import com.yashwanth.librarymanagement.modules.search.repository.SavedSearchRepository;
import com.yashwanth.librarymanagement.modules.search.repository.SearchHistoryRepository;
import com.yashwanth.librarymanagement.modules.search.repository.SearchSuggestionRepository;
import com.yashwanth.librarymanagement.modules.search.service.EnterpriseSearchService;
import com.yashwanth.librarymanagement.modules.search.validator.SearchValidator;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class EnterpriseSearchServiceImpl implements EnterpriseSearchService {
    private final SearchEngine searchEngine;
    private final SearchHistoryRepository historyRepository;
    private final SearchSuggestionRepository suggestionRepository;
    private final SavedSearchRepository savedSearchRepository;
    private final SearchMapper mapper;
    private final SearchValidator validator;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    public SearchResponse search(String keyword, SearchModule module, int page, int size, String username) {
        return advanced(new AdvancedSearchRequest(keyword, module == null ? SearchModule.GLOBAL : module, SearchOperator.OR,
                SearchSort.RELEVANCE, Map.of(), false, false, false, false, false, true, page, size), username);
    }

    @Override
    public SearchResponse advanced(AdvancedSearchRequest request, String username) {
        validator.validate(request);
        long start = System.nanoTime();
        List<SearchResultItem> all = searchEngine.search(request);
        int size = request.size() <= 0 ? 20 : request.size();
        int from = Math.min(Math.max(request.page(), 0) * size, all.size());
        int to = Math.min(from + size, all.size());
        long elapsed = (System.nanoTime() - start) / 1_000_000;
        Map<String, Long> grouped = all.stream().collect(Collectors.groupingBy(item -> item.module().name(), Collectors.counting()));
        recordHistory(username, request, elapsed, all.size());
        recordSuggestion(request.keyword());
        audit(request.filters() == null || request.filters().isEmpty() ? "SEARCH_PERFORMED" : "ADVANCED_SEARCH", username);
        return new SearchResponse(request.keyword(), all.size(), elapsed, request.page(), size, grouped, all.subList(from, to), Instant.now());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SearchSuggestionResponse> suggestions(String prefix) {
        return suggestionRepository.findByEnabledTrueAndKeywordStartingWithIgnoreCaseOrderByPopularityDesc(prefix == null ? "" : prefix,
                PageRequest.of(0, 10)).stream().map(item -> new SearchSuggestionResponse(item.getKeyword(), item.getPopularity())).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SearchHistoryResponse> history(String username, Pageable pageable) {
        return historyRepository.findByUsernameOrderBySearchedAtDesc(username, pageable).map(mapper::toResponse);
    }

    @Override
    public void clearHistory(String username) {
        historyRepository.deleteByUsername(username);
    }

    @Override
    public SavedSearchResponse save(SavedSearchRequest request, String username) {
        SavedSearch saved = savedSearchRepository.save(SavedSearch.builder().username(username).searchName(request.searchName())
                .searchQuery(request.searchQuery()).searchFilters(request.searchFilters()).defaultSearch(request.defaultSearch()).build());
        audit("SAVED_SEARCH_CREATED", username);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SavedSearchResponse> saved(String username) {
        return savedSearchRepository.findByUsernameOrderByUpdatedAtDesc(username).stream().map(mapper::toResponse).toList();
    }

    @Override
    public SavedSearchResponse updateSaved(UUID id, SavedSearchRequest request, String username) {
        SavedSearch saved = findSaved(id, username);
        saved.setSearchName(request.searchName());
        saved.setSearchQuery(request.searchQuery());
        saved.setSearchFilters(request.searchFilters());
        saved.setDefaultSearch(request.defaultSearch());
        return mapper.toResponse(saved);
    }

    @Override
    public void deleteSaved(UUID id, String username) {
        savedSearchRepository.delete(findSaved(id, username));
        audit("SAVED_SEARCH_DELETED", username);
    }

    @Override
    public long reindex() {
        audit("REINDEX_STARTED", "SYSTEM");
        long count = searchEngine.reindex();
        audit("REINDEX_COMPLETED", "SYSTEM");
        return count;
    }

    @Override
    public long reindex(SearchModule module) {
        audit("REINDEX_STARTED", "SYSTEM");
        long count = searchEngine.reindex(module.name());
        audit("REINDEX_COMPLETED", "SYSTEM");
        return count;
    }

    @Override
    @Transactional(readOnly = true)
    public SearchAnalyticsResponse analytics() {
        return new SearchAnalyticsResponse(historyRepository.count(), historyRepository.countByResultCount(0),
                historyRepository.averageResponseTime(), historyRepository.topKeywords(PageRequest.of(0, 10)).stream().map(this::metric).toList(),
                historyRepository.topModules(PageRequest.of(0, 10)).stream().map(this::metric).toList());
    }

    private void recordHistory(String username, AdvancedSearchRequest request, long elapsed, long resultCount) {
        historyRepository.save(SearchHistory.builder().username(username).keyword(request.keyword())
                .module(request.module() == null ? SearchModule.GLOBAL : request.module()).filters(String.valueOf(request.filters()))
                .executionTime(elapsed).resultCount(resultCount).build());
    }

    private void recordSuggestion(String keyword) {
        SearchSuggestion suggestion = suggestionRepository.findByKeywordIgnoreCase(keyword)
                .orElseGet(() -> SearchSuggestion.builder().keyword(keyword).enabled(true).build());
        suggestion.setPopularity(suggestion.getPopularity() + 1);
        suggestion.setLastUsed(Instant.now());
        suggestionRepository.save(suggestion);
    }

    private SavedSearch findSaved(UUID id, String username) {
        return savedSearchRepository.findById(id)
                .filter(saved -> saved.getUsername().equals(username))
                .orElseThrow(() -> new SearchException("Saved search not found"));
    }

    private SearchAnalyticsResponse.Metric metric(Object[] row) {
        return new SearchAnalyticsResponse.Metric(String.valueOf(row[0]), ((Number) row[1]).longValue());
    }

    private void audit(String action, String username) {
        eventPublisher.publishEvent(AuditEvent.builder().eventType(AuditEventType.SYSTEM_EVENT).action(action)
                .moduleName("ENTERPRISE_SEARCH").entityName("Search").username(username)
                .severity(AuditSeverity.INFO).remarks("Enterprise search workflow event").build());
    }
}
