package com.yashwanth.librarymanagement.modules.support.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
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
@Table(name = "support_tickets", indexes = {
        @Index(name = "idx_support_tickets_status", columnList = "status"),
        @Index(name = "idx_support_tickets_role", columnList = "requester_role"),
        @Index(name = "idx_support_tickets_requester", columnList = "requester_username"),
        @Index(name = "idx_support_tickets_created_at", columnList = "created_at")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class SupportTicket {
    @Id
    private UUID id;

    @Column(name = "ticket_number", nullable = false, unique = true, length = 40)
    private String ticketNumber;

    @Column(nullable = false, length = 120)
    private String category;

    @Column(nullable = false, length = 180)
    private String subject;

    @Column(nullable = false, length = 4_000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private SupportTicketStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private SupportTicketPriority priority;

    @Column(name = "requester_username", nullable = false, length = 120)
    private String requesterUsername;

    @Column(name = "requester_name", length = 180)
    private String requesterName;

    @Column(name = "requester_email", length = 254)
    private String requesterEmail;

    @Column(name = "requester_role", length = 80)
    private String requesterRole;

    @Column(name = "assigned_to", length = 120)
    private String assignedTo;

    @Column(length = 2_000)
    private String resolution;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Column
    private Instant resolvedAt;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        id = id == null ? UUID.randomUUID() : id;
        createdAt = createdAt == null ? now : createdAt;
        updatedAt = now;
        status = status == null ? SupportTicketStatus.OPEN : status;
        priority = priority == null ? SupportTicketPriority.MEDIUM : priority;
        ticketNumber = ticketNumber == null ? "SUP-" + now.toEpochMilli() : ticketNumber;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
        if ((status == SupportTicketStatus.RESOLVED || status == SupportTicketStatus.CLOSED) && resolvedAt == null) {
            resolvedAt = updatedAt;
        }
    }
}
