package com.yashwanth.librarymanagement.modules.search.validator;

import com.yashwanth.librarymanagement.modules.search.dto.request.AdvancedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.exception.SearchException;
import org.springframework.stereotype.Component;

@Component
public class SearchValidator {
    public void validateKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            throw new SearchException("Search keyword is required");
        }
        if (keyword.length() > 300) {
            throw new SearchException("Search keyword cannot exceed 300 characters");
        }
    }

    public void validate(AdvancedSearchRequest request) {
        validateKeyword(request.keyword());
        if (request.filters() != null && request.filters().size() > 25) {
            throw new SearchException("Search filters cannot exceed 25 entries");
        }
        if (request.size() < 1 || request.size() > 100) {
            throw new SearchException("Search page size must be between 1 and 100");
        }
    }
}
