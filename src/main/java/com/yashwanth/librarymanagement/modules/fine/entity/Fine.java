package com.yashwanth.librarymanagement.modules.fine.entity;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationTransaction;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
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
        name = "library_fines",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_fines_number", columnNames = "fine_number"),
        indexes = {
                @Index(name = "idx_library_fines_member", columnList = "member_id"),
                @Index(name = "idx_library_fines_transaction", columnList = "circulation_transaction_id"),
                @Index(name = "idx_library_fines_copy", columnList = "book_copy_id"),
                @Index(name = "idx_library_fines_type", columnList = "fine_type"),
                @Index(name = "idx_library_fines_payment_status", columnList = "payment_status"),
                @Index(name = "idx_library_fines_status", columnList = "fine_status"),
                @Index(name = "idx_library_fines_due_date", columnList = "due_date"),
                @Index(name = "idx_library_fines_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Fine {
    @Id
    private UUID id;

    @Column(name = "fine_number", nullable = false, length = 80)
    private String fineNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "circulation_transaction_id")
    private CirculationTransaction circulationTransaction;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_copy_id")
    private BookCopy bookCopy;

    @Enumerated(EnumType.STRING)
    @Column(name = "fine_type", nullable = false, length = 40)
    private FineType fineType;

    @Column(nullable = false, length = 500)
    private String reason;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal discountAmount;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal waiverAmount;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal paidAmount;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal outstandingAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 40)
    private PaymentStatus paymentStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "fine_status", nullable = false, length = 40)
    private FineStatus fineStatus;

    private LocalDate dueDate;

    private LocalDate paidDate;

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
        discountAmount = zeroIfNull(discountAmount);
        waiverAmount = zeroIfNull(waiverAmount);
        paidAmount = zeroIfNull(paidAmount);
        amount = zeroIfNull(amount);
        outstandingAmount = outstandingAmount == null ? amount.subtract(discountAmount).subtract(waiverAmount).subtract(paidAmount) : outstandingAmount;
        paymentStatus = paymentStatus == null ? PaymentStatus.UNPAID : paymentStatus;
        fineStatus = fineStatus == null ? FineStatus.ACTIVE : fineStatus;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }

    private BigDecimal zeroIfNull(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
