package com.yashwanth.librarymanagement.modules.inventory.dto.request;

import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateInventoryStatusRequest(
        @NotNull InventoryStatus status,
        @Size(max = 1500) String remarks) {}
