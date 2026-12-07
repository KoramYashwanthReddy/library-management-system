package com.yashwanth.librarymanagement.modules.reservation.entity;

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
        name = "library_reservations",
        uniqueConstraints = @UniqueConstraint(name = "uk_library_reservations_number", columnNames = "reservation_number"),
        indexes = {
                @Index(name = "idx_library_reservations_member", columnList = "member_id"),
                @Index(name = "idx_library_reservations_book", columnList = "book_id"),
                @Index(name = "idx_library_reservations_copy", columnList = "allocated_book_copy_id"),
                @Index(name = "idx_library_reservations_status", columnList = "status"),
                @Index(name = "idx_library_reservations_queue", columnList = "book_id,status,priority,queue_position"),
                @Index(name = "idx_library_reservations_expiry", columnList = "reservation_expiry_date"),
                @Index(name = "idx_library_reservations_deleted", columnList = "deleted")
        })
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Reservation {
    @Id
    private UUID id;

    @Column(name = "reservation_number", nullable = false, length = 80)
    private String reservationNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allocated_book_copy_id")
    private BookCopy allocatedBookCopy;

    @Column(nullable = false)
    private int queuePosition;

    @Column(nullable = false)
    private LocalDate reservationDate;

    @Column(nullable = false)
    private LocalDate reservationExpiryDate;

    private LocalDate allocationDate;

    private LocalDate collectedDate;

    private LocalDate cancellationDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ReservationStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ReservationPriority priority;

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
        reservationDate = reservationDate == null ? LocalDate.now() : reservationDate;
        reservationExpiryDate = reservationExpiryDate == null ? reservationDate.plusDays(3) : reservationExpiryDate;
        status = status == null ? ReservationStatus.PENDING : status;
        priority = priority == null ? ReservationPriority.NORMAL : priority;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
