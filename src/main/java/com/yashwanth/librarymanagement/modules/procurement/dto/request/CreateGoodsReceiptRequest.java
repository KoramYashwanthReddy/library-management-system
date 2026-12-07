package com.yashwanth.librarymanagement.modules.procurement.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record CreateGoodsReceiptRequest(
        @NotNull UUID purchaseOrderId,
        LocalDate receivedDate,
        String remarks,
        @NotEmpty List<@Valid GoodsReceiptItemRequest> items) {}
