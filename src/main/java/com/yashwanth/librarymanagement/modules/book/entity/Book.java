package com.yashwanth.librarymanagement.modules.book.entity;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.common.enums.Status;
import com.yashwanth.librarymanagement.modules.author.entity.Author;
import com.yashwanth.librarymanagement.modules.category.entity.Category;
import com.yashwanth.librarymanagement.modules.publisher.entity.Publisher;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;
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
@Table(
        name = "library_books",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_library_books_code", columnNames = "code"),
                @UniqueConstraint(name = "uk_library_books_isbn13", columnNames = "isbn13")
        },
        indexes = {
                @Index(name = "idx_library_books_title", columnList = "title"),
                @Index(name = "idx_library_books_category", columnList = "category_id"),
                @Index(name = "idx_library_books_publisher", columnList = "publisher_id"),
                @Index(name = "idx_library_books_publication_year", columnList = "publication_year"),
                @Index(name = "idx_library_books_status", columnList = "status"),
                @Index(name = "idx_library_books_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Book {
    @Id
    private UUID id;

    @Column(nullable = false, length = 80)
    private String code;

    @Column(length = 20)
    private String isbn10;

    @Column(length = 20)
    private String isbn13;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(length = 300)
    private String subtitle;

    @Column(length = 5_000)
    private String description;

    @Column(length = 80)
    private String edition;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Language language;

    @Column(name = "publication_year")
    private Integer publicationYear;

    private LocalDate publicationDate;

    private Integer numberOfPages;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private BookFormat bookFormat;

    @Column(length = 500)
    private String bookCoverUrl;

    @Column(length = 500)
    private String thumbnailUrl;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "publisher_id")
    private Publisher publisher;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "library_book_authors",
            joinColumns = @JoinColumn(name = "book_id"),
            inverseJoinColumns = @JoinColumn(name = "author_id"))
    @Builder.Default
    private Set<Author> authors = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "library_book_keywords", joinColumns = @JoinColumn(name = "book_id"))
    @Column(name = "keyword", length = 80)
    @Builder.Default
    private Set<String> keywords = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "library_book_tags", joinColumns = @JoinColumn(name = "book_id"))
    @Column(name = "tag", length = 80)
    @Builder.Default
    private Set<String> tags = new LinkedHashSet<>();

    @Column(length = 120)
    private String shelfLocation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Status status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private BookAvailabilityStatus availabilityStatus;

    @Column(nullable = false)
    private boolean deleted;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Column(length = 100)
    private String createdBy;

    @Column(length = 100)
    private String updatedBy;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        language = language == null ? Language.ENGLISH : language;
        bookFormat = bookFormat == null ? BookFormat.HARDCOVER : bookFormat;
        status = status == null ? Status.ACTIVE : status;
        availabilityStatus = availabilityStatus == null ? BookAvailabilityStatus.AVAILABLE : availabilityStatus;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
