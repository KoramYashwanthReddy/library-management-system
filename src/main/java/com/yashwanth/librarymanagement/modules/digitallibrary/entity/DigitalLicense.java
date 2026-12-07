package com.yashwanth.librarymanagement.modules.digitallibrary.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;
import lombok.*;

@Getter @Setter @Builder @Entity @Table(name = "library_digital_licenses")
@NoArgsConstructor(access = AccessLevel.PROTECTED) @AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DigitalLicense {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "digital_asset_id", nullable = false) private DigitalLibraryAsset digitalAsset;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 40) private LicenseType licenseType;
    @Column(nullable = false) private int maxConcurrentUsers;
    @Column(nullable = false) private LocalDate startDate;
    @Column(nullable = false) private LocalDate endDate;
    @Column(nullable = false) private boolean renewable;
    @Column(nullable = false, length = 160) private String provider;
    @PrePersist void prePersist() { id = id == null ? UUID.randomUUID() : id; licenseType = licenseType == null ? LicenseType.PURCHASED : licenseType; maxConcurrentUsers = maxConcurrentUsers <= 0 ? 1 : maxConcurrentUsers; }
}
