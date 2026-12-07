package com.yashwanth.librarymanagement.modules.search.util;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class SearchHighlighterTests {
    @Test
    void matchingKeywordIsHighlightedCaseInsensitively() {
        assertEquals("<mark>Java</mark> Patterns", new SearchHighlighter().highlight("Java Patterns", "java"));
    }
}
