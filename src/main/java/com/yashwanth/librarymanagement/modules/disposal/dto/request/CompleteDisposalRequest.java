package com.yashwanth.librarymanagement.modules.disposal.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

public record CompleteDisposalRequest(@NotNull UUID disposalMethodId,
        Map<UUID, @DecimalMin("0.00") BigDecimal> finalValues,
        String remarks) {}
