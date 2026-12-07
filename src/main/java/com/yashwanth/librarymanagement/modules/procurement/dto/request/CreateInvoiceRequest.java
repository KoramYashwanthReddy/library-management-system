package com.yashwanth.librarymanagement.modules.procurement.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record CreateInvoiceRequest(
        @NotNull UUID purchaseOrderId,
        LocalDate invoiceDate,
        LocalDate dueDate,
        @NotEmpty List<@Valid InvoiceItemRequest> items) {}
