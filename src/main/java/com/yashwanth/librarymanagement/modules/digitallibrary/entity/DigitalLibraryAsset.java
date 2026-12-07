package com.yashwanth.librarymanagement.modules.digitallibrary.entity;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.modules.author.entity.Author;
import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.publisher.entity.Publisher;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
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
@Table(name = "library_digital_library_assets",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_digital_assets_code", columnNames = "asset_code"),
        indexes = {
                @Index(name = "idx_library_digital_assets_title", columnList = "title"),
                @Index(name = "idx_library_digital_assets_isbn", columnList = "isbn"),
                @Index(name = "idx_library_digital_assets_type", columnList = "asset_type"),
                @Index(name = "idx_library_digital_assets_status", columnList = "status"),
                @Index(name = "idx_library_digital_assets_visibility", columnList = "visibility")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DigitalLibraryAsset {
    @Id
    private UUID id;

    @Column(name = "asset_code", nullable = false, length = 80)
    private String assetCode;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(length = 300)
    private String subtitle;

    @Column(length = 5_000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id")
    private Book book;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id")
    private Author author;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "publisher_id")
    private Publisher publisher;

    @Column(length = 30)
    private String isbn;

    @Enumerated(EnumType.STRING)
    @Column(name = "asset_type", nullable = false, length = 40)
    private AssetType assetType;

    @Column(name = "file_format", nullable = false, length = 40)
    private String fileFormat;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Language language;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    @Column(name = "page_count")
    private Integer pageCount;

    @Column
    private Long duration;

    @Column(name = "thumbnail_url", length = 1_000)
    private String thumbnailUrl;

    @Column(name = "preview_url", length = 1_000)
    private String previewUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "storage_provider", nullable = false, length = 40)
    private DigitalStorageProvider storageProvider;

    @Column(name = "storage_path", length = 1_000)
    private String storagePath;

    @Column(length = 128)
    private String checksum;

    @Column(nullable = false)
    private int version;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private DigitalAssetStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Visibility visibility;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "digitalAsset", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<DigitalAssetVersion> versions = new ArrayList<>();

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        assetType = assetType == null ? AssetType.OTHER : assetType;
        language = language == null ? Language.ENGLISH : language;
        storageProvider = storageProvider == null ? DigitalStorageProvider.LOCAL : storageProvider;
        status = status == null ? DigitalAssetStatus.DRAFT : status;
        visibility = visibility == null ? Visibility.PRIVATE : visibility;
        version = version <= 0 ? 1 : version;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }

    public void addVersion(DigitalAssetVersion assetVersion) {
        versions.add(assetVersion);
        assetVersion.setDigitalAsset(this);
    }
}
