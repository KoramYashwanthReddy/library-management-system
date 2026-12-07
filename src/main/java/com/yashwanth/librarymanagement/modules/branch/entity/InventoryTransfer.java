package com.yashwanth.librarymanagement.modules.branch.entity;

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
        name = "library_inventory_transfers",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_inventory_transfer_number", columnNames = "transfer_number"),
        indexes = {
                @Index(name = "idx_library_inventory_transfers_copy", columnList = "book_copy_id"),
                @Index(name = "idx_library_inventory_transfers_source", columnList = "source_branch_id"),
                @Index(name = "idx_library_inventory_transfers_destination", columnList = "destination_branch_id"),
                @Index(name = "idx_library_inventory_transfers_status", columnList = "status"),
                @Index(name = "idx_library_inventory_transfers_created", columnList = "created_at")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class InventoryTransfer {
    @Id
    private UUID id;

    @Column(name = "transfer_number", nullable = false, length = 80)
    private String transferNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_copy_id", nullable = false)
    private BookCopy bookCopy;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "source_branch_id", nullable = false)
    private LibraryBranch sourceBranch;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "destination_branch_id", nullable = false)
    private LibraryBranch destinationBranch;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private InventoryTransferStatus status;

    @Column(length = 1_500)
    private String reason;

    @Column(length = 1_500)
    private String remarks;

    private Instant requestedAt;
    private Instant approvedAt;
    private Instant dispatchedAt;
    private Instant receivedAt;
    private Instant rejectedAt;
    private Instant cancelledAt;

    @Column(length = 100)
    private String requestedBy;

    @Column(length = 100)
    private String approvedBy;

    @Column(length = 100)
    private String receivedBy;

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
        requestedAt = requestedAt == null ? now : requestedAt;
        status = status == null ? InventoryTransferStatus.REQUESTED : status;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
