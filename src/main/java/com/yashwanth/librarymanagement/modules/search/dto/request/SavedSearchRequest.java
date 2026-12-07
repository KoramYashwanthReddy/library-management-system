package com.yashwanth.librarymanagement.modules.search.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SavedSearchRequest(@NotBlank @Size(max = 180) String searchName,
        @NotBlank @Size(max = 500) String searchQuery, String searchFilters, boolean defaultSearch) {
}
