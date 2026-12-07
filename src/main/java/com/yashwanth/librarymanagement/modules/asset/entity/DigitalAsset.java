package com.yashwanth.librarymanagement.modules.asset.entity;

import com.yashwanth.librarymanagement.modules.author.entity.Author;
import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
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
@Table(
        name = "library_digital_assets",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_assets_number", columnNames = "asset_number"),
        indexes = {
                @Index(name = "idx_library_assets_number", columnList = "asset_number"),
                @Index(name = "idx_library_assets_checksum", columnList = "checksum"),
                @Index(name = "idx_library_assets_category", columnList = "asset_category"),
                @Index(name = "idx_library_assets_type", columnList = "asset_type"),
                @Index(name = "idx_library_assets_book", columnList = "book_id"),
                @Index(name = "idx_library_assets_member", columnList = "member_id"),
                @Index(name = "idx_library_assets_author", columnList = "author_id"),
                @Index(name = "idx_library_assets_uploaded_by", columnList = "uploaded_by"),
                @Index(name = "idx_library_assets_visibility", columnList = "visibility"),
                @Index(name = "idx_library_assets_created", columnList = "created_at"),
                @Index(name = "idx_library_assets_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DigitalAsset {
    @Id
    private UUID id;

    @Column(name = "asset_number", nullable = false, length = 80)
    private String assetNumber;

    @Column(name = "original_file_name", nullable = false, length = 255)
    private String originalFileName;

    @Column(name = "stored_file_name", nullable = false, length = 255)
    private String storedFileName;

    @Column(name = "file_extension", nullable = false, length = 30)
    private String fileExtension;

    @Column(name = "mime_type", nullable = false, length = 160)
    private String mimeType;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    @Column(nullable = false, length = 128)
    private String checksum;

    @Enumerated(EnumType.STRING)
    @Column(name = "storage_provider", nullable = false, length = 40)
    private StorageProvider storageProvider;

    @Column(name = "storage_path", nullable = false, length = 1_000)
    private String storagePath;

    @Column(name = "download_url", length = 1_000)
    private String downloadUrl;

    @Column(name = "thumbnail_url", length = 1_000)
    private String thumbnailUrl;

    @Column(name = "preview_url", length = 1_000)
    private String previewUrl;

    @Column(nullable = false)
    private int version;

    @Enumerated(EnumType.STRING)
    @Column(name = "asset_category", nullable = false, length = 50)
    private AssetCategory assetCategory;

    @Column(name = "asset_type", nullable = false, length = 80)
    private String assetType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id")
    private Book book;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id")
    private Member member;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id")
    private Author author;

    @Column(name = "uploaded_by", nullable = false, length = 120)
    private String uploadedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private AssetVisibility visibility;

    @Column(name = "download_count", nullable = false)
    private long downloadCount;

    @Column(name = "last_downloaded")
    private Instant lastDownloaded;

    @Enumerated(EnumType.STRING)
    @Column(name = "virus_scan_status", nullable = false, length = 40)
    private VirusScanStatus virusScanStatus;

    @Column(length = 1_500)
    private String remarks;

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
        version = version <= 0 ? 1 : version;
        storageProvider = storageProvider == null ? StorageProvider.LOCAL : storageProvider;
        assetCategory = assetCategory == null ? AssetCategory.GENERAL : assetCategory;
        visibility = visibility == null ? AssetVisibility.PRIVATE : visibility;
        virusScanStatus = virusScanStatus == null ? VirusScanStatus.PENDING : virusScanStatus;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
