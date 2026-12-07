package com.yashwanth.librarymanagement.modules.search.util;

import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

@Component
public class SearchHighlighter {
    public String highlight(String text, String keyword) {
        if (text == null || keyword == null || keyword.isBlank()) {
            return text;
        }
        return Pattern.compile(Pattern.quote(keyword), Pattern.CASE_INSENSITIVE)
                .matcher(text)
                .replaceAll(match -> "<mark>" + match.group() + "</mark>");
    }
}
