package com.yashwanth.librarymanagement.modules.search.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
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
@Table(name = "library_saved_searches", indexes = {
        @Index(name = "idx_library_saved_searches_user", columnList = "username"),
        @Index(name = "idx_library_saved_searches_default", columnList = "is_default")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class SavedSearch {
    @Id
    private UUID id;

    @Column(nullable = false, length = 120)
    private String username;

    @Column(name = "search_name", nullable = false, length = 180)
    private String searchName;

    @Column(name = "search_query", nullable = false, length = 500)
    private String searchQuery;

    @Column(name = "search_filters", length = 4_000)
    private String searchFilters;

    @Column(name = "is_default", nullable = false)
    private boolean defaultSearch;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
