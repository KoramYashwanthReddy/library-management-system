package com.yashwanth.librarymanagement.modules.search.validator;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.yashwanth.librarymanagement.modules.search.dto.request.AdvancedSearchRequest;
import com.yashwanth.librarymanagement.modules.search.entity.SearchModule;
import com.yashwanth.librarymanagement.modules.search.exception.SearchException;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SearchValidatorTests {
    private final SearchValidator validator = new SearchValidator();

    @Test
    void blankKeywordIsRejected() {
        assertThrows(SearchException.class, () -> validator.validateKeyword(" "));
    }

    @Test
    void tooManyFiltersAreRejected() {
        Map<String, String> filters = java.util.stream.IntStream.range(0, 26).boxed()
                .collect(java.util.stream.Collectors.toMap(String::valueOf, String::valueOf));
        AdvancedSearchRequest request = new AdvancedSearchRequest("java", SearchModule.BOOK, null, null, filters,
                false, false, false, false, false, true, 0, 20);

        assertThrows(SearchException.class, () -> validator.validate(request));
    }

    @Test
    void validSearchIsAccepted() {
        AdvancedSearchRequest request = new AdvancedSearchRequest("java", SearchModule.BOOK, null, null, Map.of(),
                false, false, false, false, false, true, 0, 20);

        assertDoesNotThrow(() -> validator.validate(request));
    }
}
