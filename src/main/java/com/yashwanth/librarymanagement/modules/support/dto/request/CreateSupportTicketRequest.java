package com.yashwanth.librarymanagement.modules.support.dto.request;

import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateSupportTicketRequest(
        @NotBlank @Size(max = 120) String category,
        @NotBlank @Size(max = 180) String subject,
        @NotBlank @Size(max = 4_000) String description,
        SupportTicketPriority priority) {}
