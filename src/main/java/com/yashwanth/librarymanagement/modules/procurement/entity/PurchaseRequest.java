package com.yashwanth.librarymanagement.modules.procurement.entity;

import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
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
@Table(
        name = "library_purchase_requests",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_purchase_requests_number", columnNames = "request_number"),
        indexes = {
                @Index(name = "idx_purchase_requests_branch", columnList = "branch_id"),
                @Index(name = "idx_purchase_requests_status", columnList = "status"),
                @Index(name = "idx_purchase_requests_priority", columnList = "priority"),
                @Index(name = "idx_purchase_requests_requested_by", columnList = "requested_by_id"),
                @Index(name = "idx_purchase_requests_date", columnList = "request_date")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class PurchaseRequest {
    @Id
    private UUID id;

    @Column(name = "request_number", nullable = false, length = 80)
    private String requestNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requested_by_id", nullable = false)
    private AuthUser requestedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id", nullable = false)
    private LibraryBranch branch;

    @Column(nullable = false)
    private LocalDate requestDate;

    @Column(nullable = false, length = 2_000)
    private String justification;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Priority priority;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private PurchaseRequestStatus status;

    private LocalDate expectedDeliveryDate;

    @Column(length = 1_500)
    private String remarks;

    @Column(length = 100)
    private String createdBy;

    @Column(length = 100)
    private String updatedBy;

    @Column(length = 100)
    private String approvedBy;

    private Instant approvedAt;

    @Column(length = 500)
    private String rejectionReason;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Builder.Default
    @OneToMany(mappedBy = "purchaseRequest", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PurchaseRequestItem> items = new ArrayList<>();

    public void addItem(PurchaseRequestItem item) {
        items.add(item);
        item.setPurchaseRequest(this);
    }

    public void replaceItems(List<PurchaseRequestItem> replacement) {
        items.clear();
        replacement.forEach(this::addItem);
    }

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        requestDate = requestDate == null ? LocalDate.now() : requestDate;
        status = status == null ? PurchaseRequestStatus.DRAFT : status;
        priority = priority == null ? Priority.MEDIUM : priority;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
