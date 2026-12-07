package com.yashwanth.librarymanagement.modules.search.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.search.dto.request.AdvancedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.dto.request.SavedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.dto.response.SavedSearchResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchAnalyticsResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchHistoryResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchResponse;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchSuggestionResponse;
import com.yashwanth.librarymanagement.modules.search.entity.SearchModule;
import com.yashwanth.librarymanagement.modules.search.service.EnterpriseSearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/search")
@Tag(name = "Enterprise Search", description = "Global search, advanced filtering, saved searches, history, analytics, and reindexing")
@SecurityRequirement(name = "bearer-jwt")
public class EnterpriseSearchController {
    private static final String SEARCH = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARIAN','MEMBER')";
    private static final String ADVANCED = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARIAN')";
    private static final String REINDEX = "hasAnyRole('SUPER_ADMIN','ADMIN')";

    private final EnterpriseSearchService searchService;
    private final ResponseBuilder responseBuilder;

    @GetMapping
    @PreAuthorize(SEARCH)
    @Operation(summary = "Global search")
    public ApiResponse<SearchResponse> search(@RequestParam String keyword,
            @RequestParam(required = false) SearchModule module,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(searchService.search(keyword, module, page, size, actor.getUsername()),
                servletRequest.getRequestURI());
    }

    @PostMapping("/advanced")
    @PreAuthorize(ADVANCED)
    @Operation(summary = "Advanced search with filters")
    public ApiResponse<SearchResponse> advanced(@Valid @RequestBody AdvancedSearchRequest request,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(searchService.advanced(request, actor.getUsername()), servletRequest.getRequestURI());
    }

    @GetMapping("/suggestions")
    @PreAuthorize(SEARCH)
    @Operation(summary = "Search suggestions")
    public ApiResponse<List<SearchSuggestionResponse>> suggestions(@RequestParam(required = false) String prefix,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(searchService.suggestions(prefix), servletRequest.getRequestURI());
    }

    @GetMapping("/history")
    @PreAuthorize(SEARCH)
    @Operation(summary = "Recent search history")
    public ApiResponse<Page<SearchHistoryResponse>> history(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(searchService.history(actor.getUsername(), PageRequest.of(page, size)),
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/history")
    @PreAuthorize(SEARCH)
    @Operation(summary = "Clear search history")
    public ApiResponse<Void> clearHistory(@AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        searchService.clearHistory(actor.getUsername());
        return responseBuilder.success(null, "Search history cleared", servletRequest.getRequestURI());
    }

    @PostMapping("/saved")
    @PreAuthorize(SEARCH)
    @Operation(summary = "Create saved search")
    public ApiResponse<SavedSearchResponse> save(@Valid @RequestBody SavedSearchRequest request,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(searchService.save(request, actor.getUsername()), "Saved search created",
                servletRequest.getRequestURI());
    }

    @GetMapping("/saved")
    @PreAuthorize(SEARCH)
    @Operation(summary = "List saved searches")
    public ApiResponse<List<SavedSearchResponse>> saved(@AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(searchService.saved(actor.getUsername()), servletRequest.getRequestURI());
    }

    @PutMapping("/saved/{id}")
    @PreAuthorize(SEARCH)
    @Operation(summary = "Update saved search")
    public ApiResponse<SavedSearchResponse> updateSaved(@PathVariable UUID id, @Valid @RequestBody SavedSearchRequest request,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(searchService.updateSaved(id, request, actor.getUsername()), "Saved search updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/saved/{id}")
    @PreAuthorize(SEARCH)
    @Operation(summary = "Delete saved search")
    public ApiResponse<Void> deleteSaved(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        searchService.deleteSaved(id, actor.getUsername());
        return responseBuilder.success(null, "Saved search deleted", servletRequest.getRequestURI());
    }

    @PostMapping("/reindex")
    @PreAuthorize(REINDEX)
    @Operation(summary = "Full search reindex")
    public ApiResponse<Map<String, Long>> reindex(HttpServletRequest servletRequest) {
        return responseBuilder.success(Map.of("indexed", searchService.reindex()), "Reindex completed",
                servletRequest.getRequestURI());
    }

    @PostMapping("/reindex/module/{module}")
    @PreAuthorize(REINDEX)
    @Operation(summary = "Module search reindex")
    public ApiResponse<Map<String, Long>> reindexModule(@PathVariable SearchModule module, HttpServletRequest servletRequest) {
        return responseBuilder.success(Map.of("indexed", searchService.reindex(module)), "Module reindex completed",
                servletRequest.getRequestURI());
    }

    @GetMapping("/analytics")
    @PreAuthorize(REINDEX)
    @Operation(summary = "Search analytics")
    public ApiResponse<SearchAnalyticsResponse> analytics(HttpServletRequest servletRequest) {
        return responseBuilder.success(searchService.analytics(), servletRequest.getRequestURI());
    }
}
