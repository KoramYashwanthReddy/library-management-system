package com.yashwanth.librarymanagement.modules.branch.entity;

import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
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
        name = "library_branches",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_branches_code", columnNames = "branch_code"),
        indexes = {
                @Index(name = "idx_library_branches_name", columnList = "branch_name"),
                @Index(name = "idx_library_branches_city_country", columnList = "city,country"),
                @Index(name = "idx_library_branches_type", columnList = "branch_type"),
                @Index(name = "idx_library_branches_status", columnList = "status"),
                @Index(name = "idx_library_branches_manager", columnList = "manager_id"),
                @Index(name = "idx_library_branches_parent", columnList = "parent_branch_id"),
                @Index(name = "idx_library_branches_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class LibraryBranch {
    @Id
    private UUID id;

    @Column(name = "branch_code", nullable = false, length = 80)
    private String branchCode;

    @Column(name = "branch_name", nullable = false, length = 180)
    private String branchName;

    @Column(length = 80)
    private String shortName;

    @Enumerated(EnumType.STRING)
    @Column(name = "branch_type", nullable = false, length = 40)
    private BranchType branchType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_branch_id")
    private LibraryBranch parentBranch;

    @Column(length = 254)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 500)
    private String website;

    @Column(nullable = false, length = 255)
    private String addressLine1;

    @Column(length = 255)
    private String addressLine2;

    @Column(nullable = false, length = 120)
    private String city;

    @Column(nullable = false, length = 120)
    private String state;

    @Column(nullable = false, length = 120)
    private String country;

    @Column(nullable = false, length = 30)
    private String postalCode;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(nullable = false, length = 80)
    private String timezone;

    @Column(length = 1_500)
    private String workingHours;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private BranchStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id")
    private AuthUser manager;

    private LocalDate establishedDate;

    @Column(length = 500)
    private String logoUrl;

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
        branchType = branchType == null ? BranchType.CAMPUS_LIBRARY : branchType;
        status = status == null ? BranchStatus.ACTIVE : status;
        timezone = timezone == null || timezone.isBlank() ? "UTC" : timezone;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
