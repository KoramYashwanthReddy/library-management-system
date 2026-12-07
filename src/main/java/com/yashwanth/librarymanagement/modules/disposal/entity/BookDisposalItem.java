package com.yashwanth.librarymanagement.modules.disposal.entity;

import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCondition;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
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
import jakarta.persistence.Table;
import java.math.BigDecimal;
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
@Table(name = "library_book_disposal_items", indexes = {
        @Index(name = "idx_disposal_items_request", columnList = "disposal_request_id"),
        @Index(name = "idx_disposal_items_copy", columnList = "book_copy_id"),
        @Index(name = "idx_disposal_items_isbn", columnList = "isbn"),
        @Index(name = "idx_disposal_items_accession", columnList = "accession_number")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BookDisposalItem {
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disposal_request_id", nullable = false)
    private BookDisposalRequest disposalRequest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_copy_id", nullable = false)
    private BookCopy bookCopy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(length = 20)
    private String isbn;

    @Column(name = "accession_number", nullable = false, length = 120)
    private String accessionNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "book_condition", nullable = false, length = 40)
    private BookCondition condition;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reason_id", nullable = false)
    private DisposalReason reason;

    @Column(precision = 12, scale = 2)
    private BigDecimal estimatedValue;

    @Column(length = 1_000)
    private String remarks;

    @PrePersist
    void prePersist() {
        id = id == null ? UUID.randomUUID() : id;
    }
}
