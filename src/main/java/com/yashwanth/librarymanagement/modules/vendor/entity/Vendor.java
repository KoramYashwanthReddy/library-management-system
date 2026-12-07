package com.yashwanth.librarymanagement.modules.vendor.entity;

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
import java.math.BigDecimal;
import java.time.Instant;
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
@Table(name = "library_vendors",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_library_vendors_code", columnNames = "vendor_code"),
                @UniqueConstraint(name = "uk_library_vendors_gst", columnNames = "gst_number"),
                @UniqueConstraint(name = "uk_library_vendors_pan", columnNames = "pan_number"),
                @UniqueConstraint(name = "uk_library_vendors_email", columnNames = "email")
        },
        indexes = {
                @Index(name = "idx_library_vendors_name", columnList = "vendor_name"),
                @Index(name = "idx_library_vendors_type", columnList = "vendor_type"),
                @Index(name = "idx_library_vendors_status", columnList = "status"),
                @Index(name = "idx_library_vendors_preferred", columnList = "preferred_vendor"),
                @Index(name = "idx_library_vendors_branch", columnList = "branch_id")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Vendor {
    @Id
    private UUID id;

    @Column(name = "vendor_code", nullable = false, length = 80)
    private String vendorCode;

    @Column(name = "vendor_name", nullable = false, length = 220)
    private String vendorName;

    @Column(length = 220)
    private String legalName;

    @Enumerated(EnumType.STRING)
    @Column(name = "vendor_type", nullable = false, length = 40)
    private VendorType vendorType;

    @Column(length = 80)
    private String taxIdentificationNumber;

    @Column(name = "gst_number", length = 30)
    private String gstNumber;

    @Column(name = "pan_number", length = 20)
    private String panNumber;

    @Column(length = 254)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 500)
    private String website;

    @Column(length = 120)
    private String registrationNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private VendorStatus status;

    @Column(precision = 4, scale = 2)
    private BigDecimal rating;

    @Column(name = "preferred_vendor", nullable = false)
    private boolean preferredVendor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id")
    private LibraryBranch branch;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private VendorCategory category;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Column(length = 100)
    private String createdBy;

    @Column(length = 100)
    private String updatedBy;

    @Builder.Default
    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VendorContact> contacts = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VendorAddress> addresses = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VendorBankDetails> bankDetails = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VendorContract> contracts = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VendorPerformance> performances = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VendorDocument> documents = new ArrayList<>();

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        status = status == null ? VendorStatus.PENDING_APPROVAL : status;
        rating = rating == null ? BigDecimal.ZERO : rating;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
