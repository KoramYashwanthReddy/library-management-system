package com.yashwanth.librarymanagement.modules.search.dto.response;

import java.time.Instant;
import java.util.UUID;

public record SavedSearchResponse(UUID id, String username, String searchName, String searchQuery, String searchFilters,
        boolean defaultSearch, Instant createdAt, Instant updatedAt) {
}
