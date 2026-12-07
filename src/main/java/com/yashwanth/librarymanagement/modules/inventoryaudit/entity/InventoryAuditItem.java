package com.yashwanth.librarymanagement.modules.inventoryaudit.entity;

import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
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
import jakarta.persistence.Table;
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
@Table(name = "library_inventory_audit_items", indexes = {
        @Index(name = "idx_inventory_audit_items_audit", columnList = "audit_id"),
        @Index(name = "idx_inventory_audit_items_copy", columnList = "book_copy_id"),
        @Index(name = "idx_inventory_audit_items_barcode", columnList = "barcode"),
        @Index(name = "idx_inventory_audit_items_status", columnList = "verification_status")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class InventoryAuditItem {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "audit_id", nullable = false)
    private InventoryAudit audit;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_copy_id", nullable = false)
    private BookCopy bookCopy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(length = 20)
    private String isbn;

    @Column(nullable = false, length = 120)
    private String accessionNumber;

    @Column(length = 240)
    private String expectedLocation;

    @Column(length = 240)
    private String actualLocation;

    @Column(nullable = false, length = 120)
    private String barcode;

    @Column(length = 120)
    private String rfidTag;

    @Enumerated(EnumType.STRING)
    @Column(length = 40)
    private BookCondition physicalCondition;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false, length = 40)
    private VerificationStatus verificationStatus;

    @Column(length = 1_000)
    private String remarks;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        verificationStatus = verificationStatus == null ? VerificationStatus.NOT_VERIFIED : verificationStatus;
    }
}
