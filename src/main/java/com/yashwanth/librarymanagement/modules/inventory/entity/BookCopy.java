package com.yashwanth.librarymanagement.modules.inventory.entity;

import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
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
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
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
        name = "library_book_copies",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_library_book_copies_inventory_number", columnNames = "inventory_number"),
                @UniqueConstraint(name = "uk_library_book_copies_barcode", columnNames = "barcode"),
                @UniqueConstraint(name = "uk_library_book_copies_rfid_tag", columnNames = "rfid_tag")
        },
        indexes = {
                @Index(name = "idx_library_book_copies_book", columnList = "book_id"),
                @Index(name = "idx_library_book_copies_branch", columnList = "branch_id"),
                @Index(name = "idx_library_book_copies_shelf_rack", columnList = "shelf,rack"),
                @Index(name = "idx_library_book_copies_status", columnList = "status"),
                @Index(name = "idx_library_book_copies_condition", columnList = "condition"),
                @Index(name = "idx_library_book_copies_availability", columnList = "available"),
                @Index(name = "idx_library_book_copies_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BookCopy {
    @Id
    private UUID id;

    @Column(name = "inventory_number", nullable = false, length = 80)
    private String inventoryNumber;

    @Column(nullable = false, length = 120)
    private String barcode;

    @Column(length = 180)
    private String qrCode;

    @Column(name = "rfid_tag", length = 120)
    private String rfidTag;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id")
    private LibraryBranch branch;

    private LocalDate acquisitionDate;

    @Column(precision = 12, scale = 2)
    private BigDecimal purchasePrice;

    @Column(length = 180)
    private String vendor;

    @Column(length = 80)
    private String shelf;

    @Column(length = 80)
    private String rack;

    @Enumerated(EnumType.STRING)
    @Column(name = "condition", nullable = false, length = 40)
    private BookCondition condition;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private InventoryStatus status;

    @Column(nullable = false)
    private boolean available;

    private LocalDate lastInventoryAudit;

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
        condition = condition == null ? BookCondition.GOOD : condition;
        status = status == null ? InventoryStatus.AVAILABLE : status;
        available = status == InventoryStatus.AVAILABLE;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
        available = status == InventoryStatus.AVAILABLE;
    }
}
