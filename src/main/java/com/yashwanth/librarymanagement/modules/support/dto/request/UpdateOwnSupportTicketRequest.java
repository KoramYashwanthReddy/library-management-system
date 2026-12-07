package com.yashwanth.librarymanagement.modules.support.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateOwnSupportTicketRequest(
        @NotBlank @Size(max = 120) String category,
        @NotBlank @Size(max = 180) String subject,
        @NotBlank @Size(max = 4_000) String description) {}
