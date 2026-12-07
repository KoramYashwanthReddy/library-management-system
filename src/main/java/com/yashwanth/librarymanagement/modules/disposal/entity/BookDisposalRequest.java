package com.yashwanth.librarymanagement.modules.disposal.entity;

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
@Table(name = "library_book_disposal_requests",
        uniqueConstraints = @UniqueConstraint(name = "uk_book_disposal_requests_number", columnNames = "request_number"),
        indexes = {
                @Index(name = "idx_disposal_requests_branch", columnList = "branch_id"),
                @Index(name = "idx_disposal_requests_status", columnList = "status"),
                @Index(name = "idx_disposal_requests_requested_by", columnList = "requested_by_id"),
                @Index(name = "idx_disposal_requests_request_date", columnList = "request_date")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BookDisposalRequest {
    @Id
    private UUID id;

    @Column(name = "request_number", nullable = false, length = 80)
    private String requestNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id", nullable = false)
    private LibraryBranch branch;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requested_by_id", nullable = false)
    private AuthUser requestedBy;

    @Column(nullable = false)
    private LocalDate requestDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private DisposalStatus status;

    @Column(length = 1_500)
    private String remarks;

    private Instant approvalDate;

    @Column(length = 100)
    private String approvedBy;

    private Instant completedDate;

    @Column(length = 100)
    private String completedBy;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Builder.Default
    @OneToMany(mappedBy = "disposalRequest", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BookDisposalItem> items = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "request", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BookDisposalApproval> approvals = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "request", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BookDisposalRecord> records = new ArrayList<>();

    public void addItem(BookDisposalItem item) {
        items.add(item);
        item.setDisposalRequest(this);
    }

    public void replaceItems(List<BookDisposalItem> replacement) {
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
        status = status == null ? DisposalStatus.DRAFT : status;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
