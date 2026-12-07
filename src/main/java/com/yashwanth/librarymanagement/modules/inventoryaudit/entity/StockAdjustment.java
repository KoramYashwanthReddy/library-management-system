package com.yashwanth.librarymanagement.modules.inventoryaudit.entity;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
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
@Table(name = "library_stock_adjustments")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class StockAdjustment {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "audit_id", nullable = false)
    private InventoryAudit audit;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_copy_id", nullable = false)
    private BookCopy bookCopy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private AdjustmentReason adjustmentReason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private InventoryStatus oldStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private InventoryStatus newStatus;

    @Column(nullable = false, length = 100)
    private String adjustedBy;

    @Column(nullable = false)
    private Instant adjustedDate;

    @Column(length = 1_000)
    private String remarks;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        adjustedDate = adjustedDate == null ? Instant.now() : adjustedDate;
    }
}
