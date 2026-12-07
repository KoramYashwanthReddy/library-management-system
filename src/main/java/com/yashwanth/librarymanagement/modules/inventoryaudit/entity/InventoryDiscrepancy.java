package com.yashwanth.librarymanagement.modules.inventoryaudit.entity;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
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
@Table(name = "library_inventory_discrepancies")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class InventoryDiscrepancy {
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
    private DiscrepancyType discrepancyType;

    @Column(length = 500)
    private String expectedValue;

    @Column(length = 500)
    private String actualValue;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private DiscrepancySeverity severity;

    @Column(nullable = false)
    private boolean resolved;

    @Column(length = 1_000)
    private String resolutionRemarks;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        severity = severity == null ? DiscrepancySeverity.MEDIUM : severity;
    }
}
