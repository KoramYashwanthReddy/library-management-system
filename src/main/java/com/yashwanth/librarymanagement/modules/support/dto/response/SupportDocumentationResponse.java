package com.yashwanth.librarymanagement.modules.support.dto.response;

import java.util.List;

public record SupportDocumentationResponse(
        String title,
        String description,
        List<SupportDocumentationSection> sections) {
    public record SupportDocumentationSection(String title, String summary, List<String> steps) {}
}
