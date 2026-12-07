package com.yashwanth.librarymanagement.modules.branch.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record TransferInventoryRequest(
        @NotNull UUID sourceBranchId,
        @NotNull UUID destinationBranchId,
        @NotEmpty List<@NotNull UUID> bookCopyIds,
        @Size(max = 1500) String reason,
        @Size(max = 1500) String remarks) {}
