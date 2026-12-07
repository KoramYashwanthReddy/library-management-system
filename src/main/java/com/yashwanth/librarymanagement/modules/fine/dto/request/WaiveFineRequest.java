package com.yashwanth.librarymanagement.modules.fine.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record WaiveFineRequest(
        @NotNull @DecimalMin("0.01") BigDecimal amount,
        @Size(max = 1500) String remarks) {}
