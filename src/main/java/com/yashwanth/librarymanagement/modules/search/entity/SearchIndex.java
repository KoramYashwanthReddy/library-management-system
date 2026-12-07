package com.yashwanth.librarymanagement.modules.search.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "library_search_index",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_search_index_entity", columnNames = {"entity_type", "entity_id"}),
        indexes = {
                @Index(name = "idx_library_search_index_type", columnList = "entity_type"),
                @Index(name = "idx_library_search_index_language", columnList = "language"),
                @Index(name = "idx_library_search_index_status", columnList = "status"),
                @Index(name = "idx_library_search_index_last", columnList = "last_indexed")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class SearchIndex {
    @Id
    private UUID id;

    @Column(name = "entity_type", nullable = false, length = 80)
    private String entityType;

    @Column(name = "entity_id", nullable = false, length = 100)
    private String entityId;

    @Column(name = "search_text", nullable = false, length = 8_000)
    private String searchText;

    @Column(nullable = false, length = 20)
    private String language;

    @Column(name = "last_indexed", nullable = false)
    private Instant lastIndexed;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private SearchIndexStatus status;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        language = language == null ? "en" : language;
        lastIndexed = lastIndexed == null ? Instant.now() : lastIndexed;
        status = status == null ? SearchIndexStatus.INDEXED : status;
    }
}
