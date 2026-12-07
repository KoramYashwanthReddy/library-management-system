package com.yashwanth.librarymanagement.modules.vendor.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
@Table(name = "library_vendor_bank_details")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class VendorBankDetails {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id", nullable = false)
    private Vendor vendor;

    @Column(nullable = false, length = 160)
    private String bankName;

    @Column(nullable = false, length = 160)
    private String accountHolder;

    @Column(nullable = false, length = 80)
    private String accountNumber;

    @Column(length = 20)
    private String ifscCode;

    @Column(length = 20)
    private String swiftCode;

    @Column(length = 40)
    private String iban;

    @Column(length = 160)
    private String branchName;

    @Column(nullable = false)
    private boolean primaryAccount;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
    }
}
