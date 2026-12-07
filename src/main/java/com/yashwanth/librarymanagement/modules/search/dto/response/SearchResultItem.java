package com.yashwanth.librarymanagement.modules.search.dto.response;

import com.yashwanth.librarymanagement.modules.search.entity.SearchModule;
import java.util.Map;

public record SearchResultItem(SearchModule module, String entityType, String entityId, String title, String summary,
        double score, Map<String, Object> metadata, String highlight) {
}
