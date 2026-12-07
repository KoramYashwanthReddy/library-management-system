package com.yashwanth.librarymanagement.modules.search.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@Entity
@Table(name = "library_global_search_preferences",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_global_search_preferences_user", columnNames = "username"))
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class GlobalSearchPreference {
    @Id
    private UUID id;

    @Column(nullable = false, length = 120)
    private String username;

    @Enumerated(EnumType.STRING)
    @Column(name = "default_module", nullable = false, length = 40)
    private SearchModule defaultModule;

    @Enumerated(EnumType.STRING)
    @Column(name = "default_sort", nullable = false, length = 40)
    private SearchSort defaultSort;

    @Column(nullable = false)
    private int pageSize;

    @Column(name = "search_language", nullable = false, length = 20)
    private String searchLanguage;

    @Column(name = "highlight_results", nullable = false)
    private boolean highlightResults;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        defaultModule = defaultModule == null ? SearchModule.GLOBAL : defaultModule;
        defaultSort = defaultSort == null ? SearchSort.RELEVANCE : defaultSort;
        pageSize = pageSize <= 0 ? 20 : pageSize;
        searchLanguage = searchLanguage == null ? "en" : searchLanguage;
        highlightResults = true;
    }
}
