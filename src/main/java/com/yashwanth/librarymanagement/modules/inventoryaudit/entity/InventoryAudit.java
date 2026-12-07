package com.yashwanth.librarymanagement.modules.inventoryaudit.entity;

import com.yashwanth.librarymanagement.modules.branch.entity.LibraryBranch;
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
import java.time.LocalDate;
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
@Table(name = "library_inventory_audits",
        uniqueConstraints = @UniqueConstraint(name = "uk_inventory_audits_number", columnNames = "audit_number"),
        indexes = {
                @Index(name = "idx_inventory_audits_branch", columnList = "branch_id"),
                @Index(name = "idx_inventory_audits_status", columnList = "audit_status"),
                @Index(name = "idx_inventory_audits_type", columnList = "audit_type"),
                @Index(name = "idx_inventory_audits_schedule", columnList = "scheduled_date")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class InventoryAudit {
    @Id
    private UUID id;

    @Column(name = "audit_number", nullable = false, length = 80)
    private String auditNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id", nullable = false)
    private LibraryBranch branch;

    @Column(nullable = false, length = 180)
    private String auditName;

    @Enumerated(EnumType.STRING)
    @Column(name = "audit_type", nullable = false, length = 40)
    private AuditType auditType;

    @Enumerated(EnumType.STRING)
    @Column(name = "audit_status", nullable = false, length = 40)
    private AuditStatus auditStatus;

    @Column(nullable = false)
    private LocalDate scheduledDate;

    private Instant startedDate;
    private Instant completedDate;

    @Column(length = 1_500)
    private String remarks;

    @Column(length = 100)
    private String createdBy;

    @Column(length = 100)
    private String approvedBy;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Builder.Default
    @OneToMany(mappedBy = "audit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<InventoryAuditItem> items = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "audit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<InventoryDiscrepancy> discrepancies = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "audit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AuditAssignment> assignments = new ArrayList<>();

    public void addItem(InventoryAuditItem item) {
        items.add(item);
        item.setAudit(this);
    }

    public void addDiscrepancy(InventoryDiscrepancy discrepancy) {
        discrepancies.add(discrepancy);
        discrepancy.setAudit(this);
    }

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        auditStatus = auditStatus == null ? AuditStatus.PLANNED : auditStatus;
        auditType = auditType == null ? AuditType.FULL : auditType;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
