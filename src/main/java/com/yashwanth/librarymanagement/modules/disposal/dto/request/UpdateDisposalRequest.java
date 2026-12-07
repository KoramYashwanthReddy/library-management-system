package com.yashwanth.librarymanagement.modules.disposal.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

public record UpdateDisposalRequest(@NotNull UUID branchId, String remarks,
        @NotEmpty List<@Valid DisposalItemRequest> items) {}
