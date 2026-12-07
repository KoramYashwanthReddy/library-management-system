package com.yashwanth.librarymanagement.modules.disposal.entity;

import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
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
@Table(name = "library_book_disposal_records",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_disposal_records_copy", columnNames = "book_copy_id"),
                @UniqueConstraint(name = "uk_disposal_records_certificate", columnNames = "certificate_number")
        },
        indexes = {
                @Index(name = "idx_disposal_records_request", columnList = "request_id"),
                @Index(name = "idx_disposal_records_date", columnList = "disposed_date")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BookDisposalRecord {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_copy_id", nullable = false)
    private BookCopy bookCopy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false)
    private BookDisposalRequest request;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disposal_method_id", nullable = false)
    private DisposalMethod disposalMethod;

    @Column(nullable = false)
    private LocalDate disposedDate;

    @Column(nullable = false, length = 100)
    private String disposedBy;

    @Column(precision = 12, scale = 2)
    private BigDecimal finalValue;

    @Column(name = "certificate_number", nullable = false, length = 100)
    private String certificateNumber;

    @Column(length = 1_500)
    private String remarks;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
        disposedDate = disposedDate == null ? LocalDate.now() : disposedDate;
    }
}
