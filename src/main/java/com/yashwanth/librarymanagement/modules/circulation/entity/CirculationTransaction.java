package com.yashwanth.librarymanagement.modules.circulation.entity;

import com.yashwanth.librarymanagement.modules.book.entity.Book;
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
        name = "library_circulation_transactions",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_circulation_transaction_number", columnNames = "transaction_number"),
        indexes = {
                @Index(name = "idx_library_circulation_copy", columnList = "book_copy_id"),
                @Index(name = "idx_library_circulation_book", columnList = "book_id"),
                @Index(name = "idx_library_circulation_member", columnList = "member_id"),
                @Index(name = "idx_library_circulation_issue_date", columnList = "issue_date"),
                @Index(name = "idx_library_circulation_due_date", columnList = "due_date"),
                @Index(name = "idx_library_circulation_return_date", columnList = "return_date"),
                @Index(name = "idx_library_circulation_status", columnList = "transaction_status"),
                @Index(name = "idx_library_circulation_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class CirculationTransaction {
    @Id
    private UUID id;

    @Column(name = "transaction_number", nullable = false, length = 80)
    private String transactionNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_copy_id", nullable = false)
    private BookCopy bookCopy;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Column(length = 100)
    private String issuedBy;

    @Column(length = 100)
    private String returnedTo;

    @Column(name = "issue_date", nullable = false)
    private LocalDate issueDate;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "return_date")
    private LocalDate returnDate;

    @Column(nullable = false)
    private int renewCount;

    @Column(nullable = false)
    private int maximumRenewLimit;

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_status", nullable = false, length = 40)
    private CirculationStatus transactionStatus;

    @Column(length = 1_500)
    private String issueRemarks;

    @Column(length = 1_500)
    private String returnRemarks;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal fineAmount;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal lostBookCharge;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal damageCharge;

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
        transactionStatus = transactionStatus == null ? CirculationStatus.ISSUED : transactionStatus;
        fineAmount = fineAmount == null ? BigDecimal.ZERO : fineAmount;
        lostBookCharge = lostBookCharge == null ? BigDecimal.ZERO : lostBookCharge;
        damageCharge = damageCharge == null ? BigDecimal.ZERO : damageCharge;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
