package com.yashwanth.librarymanagement.modules.search.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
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
@Table(name = "library_search_history", indexes = {
        @Index(name = "idx_library_search_history_user", columnList = "username"),
        @Index(name = "idx_library_search_history_keyword", columnList = "keyword"),
        @Index(name = "idx_library_search_history_module", columnList = "module"),
        @Index(name = "idx_library_search_history_time", columnList = "searched_at")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class SearchHistory {
    @Id
    private UUID id;

    @Column(nullable = false, length = 120)
    private String username;

    @Column(nullable = false, length = 500)
    private String keyword;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private SearchModule module;

    @Column(length = 4_000)
    private String filters;

    @Column(name = "searched_at", nullable = false)
    private Instant searchedAt;

    @Column(name = "execution_time", nullable = false)
    private long executionTime;

    @Column(name = "result_count", nullable = false)
    private long resultCount;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        searchedAt = searchedAt == null ? Instant.now() : searchedAt;
        module = module == null ? SearchModule.GLOBAL : module;
    }
}
