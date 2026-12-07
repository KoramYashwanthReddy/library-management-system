package com.yashwanth.librarymanagement.modules.vendor.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.math.BigDecimal;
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
@Table(name = "library_vendor_performance")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class VendorPerformance {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id", nullable = false)
    private Vendor vendor;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal qualityRating;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal deliveryRating;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal pricingRating;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal supportRating;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal overallRating;

    @Column(nullable = false)
    private LocalDate lastEvaluationDate;

    @Column(length = 1_500)
    private String remarks;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        lastEvaluationDate = lastEvaluationDate == null ? LocalDate.now() : lastEvaluationDate;
    }
}
