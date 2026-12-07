package com.yashwanth.librarymanagement.modules.circulation.dto.response;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import java.time.LocalDate;
import java.util.UUID;

public record CirculationSummaryResponse(
        UUID id,
        String transactionNumber,
        String bookTitle,
        String barcode,
        String memberName,
        LocalDate issueDate,
        LocalDate dueDate,
        CirculationStatus transactionStatus) {}
