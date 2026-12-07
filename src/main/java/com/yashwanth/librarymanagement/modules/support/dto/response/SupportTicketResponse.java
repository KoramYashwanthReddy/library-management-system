package com.yashwanth.librarymanagement.modules.support.dto.response;

import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketPriority;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketStatus;
import java.time.Instant;
import java.util.UUID;

public record SupportTicketResponse(
        UUID id,
        String ticketNumber,
        String category,
        String subject,
        String description,
        SupportTicketStatus status,
        SupportTicketPriority priority,
        String requesterUsername,
        String requesterName,
        String requesterEmail,
        String requesterRole,
        String assignedTo,
        String resolution,
        Instant createdAt,
        Instant updatedAt,
        Instant resolvedAt) {}
