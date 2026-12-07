package com.yashwanth.librarymanagement.modules.search.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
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
@Table(name = "library_search_suggestions",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_search_suggestions_keyword", columnNames = "keyword"),
        indexes = {
                @Index(name = "idx_library_search_suggestions_keyword", columnList = "keyword"),
                @Index(name = "idx_library_search_suggestions_popularity", columnList = "popularity"),
                @Index(name = "idx_library_search_suggestions_enabled", columnList = "enabled")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class SearchSuggestion {
    @Id
    private UUID id;

    @Column(nullable = false, length = 180)
    private String keyword;

    @Column(nullable = false)
    private long popularity;

    @Column(name = "last_used")
    private Instant lastUsed;

    @Column(nullable = false)
    private boolean enabled;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        lastUsed = lastUsed == null ? Instant.now() : lastUsed;
        enabled = true;
    }
}
