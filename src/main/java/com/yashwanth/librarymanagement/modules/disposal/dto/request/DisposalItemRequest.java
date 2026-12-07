package com.yashwanth.librarymanagement.modules.disposal.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.UUID;

public record DisposalItemRequest(@NotNull UUID bookCopyId, @NotNull UUID reasonId,
        @DecimalMin("0.00") BigDecimal estimatedValue, String remarks) {}
