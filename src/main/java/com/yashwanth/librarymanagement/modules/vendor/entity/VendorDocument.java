package com.yashwanth.librarymanagement.modules.vendor.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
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
@Table(name = "library_vendor_documents")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class VendorDocument {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id", nullable = false)
    private Vendor vendor;

    @Column(nullable = false, length = 180)
    private String documentName;

    @Column(nullable = false, length = 80)
    private String documentType;

    @Column(nullable = false, length = 1_000)
    private String storagePath;

    @Column(nullable = false)
    private LocalDate uploadedDate;

    private LocalDate expiryDate;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        uploadedDate = uploadedDate == null ? LocalDate.now() : uploadedDate;
    }
}
