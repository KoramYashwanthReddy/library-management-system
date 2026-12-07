package com.yashwanth.librarymanagement.modules.circulation.dto.request;

import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

public record RenewBookRequest(
        UUID transactionId,
        String transactionNumber,
        LocalDate newDueDate,
        @Size(max = 1500) String remarks) {}
