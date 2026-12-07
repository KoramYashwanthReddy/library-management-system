package com.yashwanth.librarymanagement.modules.fine.entity;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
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
        name = "library_payments",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_library_payments_number", columnNames = "payment_number"),
                @UniqueConstraint(name = "uk_library_payments_receipt", columnNames = "receipt_number")
        },
        indexes = {
                @Index(name = "idx_library_payments_fine", columnList = "fine_id"),
                @Index(name = "idx_library_payments_member", columnList = "member_id"),
                @Index(name = "idx_library_payments_date", columnList = "payment_date"),
                @Index(name = "idx_library_payments_method", columnList = "payment_method")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Payment {
    @Id
    private UUID id;

    @Column(name = "payment_number", nullable = false, length = 80)
    private String paymentNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fine_id", nullable = false)
    private Fine fine;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false, length = 40)
    private PaymentMethod paymentMethod;

    @Column(length = 180)
    private String transactionReference;

    @Column(nullable = false)
    private LocalDate paymentDate;

    @Column(length = 100)
    private String collectedBy;

    @Column(name = "receipt_number", nullable = false, length = 80)
    private String receiptNumber;

    @Column(length = 1_500)
    private String remarks;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        paymentDate = paymentDate == null ? LocalDate.now() : paymentDate;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
