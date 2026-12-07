package com.yashwanth.librarymanagement.modules.search.dto.request;

import com.yashwanth.librarymanagement.modules.search.entity.SearchModule;
import com.yashwanth.librarymanagement.modules.search.entity.SearchOperator;
import com.yashwanth.librarymanagement.modules.search.entity.SearchSort;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;

public record AdvancedSearchRequest(@NotBlank @Size(max = 300) String keyword, SearchModule module,
        SearchOperator operator, SearchSort sort, Map<String, String> filters, boolean exact, boolean fuzzy,
        boolean prefix, boolean wildcard, boolean phrase, boolean highlight,
        @Min(0) int page, @Min(1) @Max(100) int size) {
}
