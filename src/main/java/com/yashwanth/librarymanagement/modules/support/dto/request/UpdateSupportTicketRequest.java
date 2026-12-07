package com.yashwanth.librarymanagement.modules.support.dto.request;

import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketPriority;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketStatus;
import jakarta.validation.constraints.Size;

public record UpdateSupportTicketRequest(
        SupportTicketStatus status,
        SupportTicketPriority priority,
        @Size(max = 120) String assignedTo,
        @Size(max = 2_000) String resolution) {}
