package com.yashwanth.librarymanagement.modules.circulation.dto.request;

import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

public record IssueBookRequest(
        UUID bookCopyId,
        String barcode,
        UUID memberId,
        LocalDate issueDate,
        LocalDate dueDate,
        Integer maximumRenewLimit,
        @Size(max = 1500) String remarks) {}
