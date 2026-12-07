package com.yashwanth.librarymanagement.modules.search.dto.response;

import com.yashwanth.librarymanagement.modules.search.entity.SearchModule;
import java.time.Instant;
import java.util.UUID;

public record SearchHistoryResponse(UUID id, String username, String keyword, SearchModule module, String filters,
        Instant searchedAt, long executionTime, long resultCount) {
}
