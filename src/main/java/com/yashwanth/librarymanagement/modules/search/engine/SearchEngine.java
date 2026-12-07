package com.yashwanth.librarymanagement.modules.search.engine;

import com.yashwanth.librarymanagement.modules.search.dto.request.AdvancedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.dto.response.SearchResultItem;
import java.util.List;

public interface SearchEngine {
    List<SearchResultItem> search(AdvancedSearchRequest request);
    long reindex();
    long reindex(String module);
}
