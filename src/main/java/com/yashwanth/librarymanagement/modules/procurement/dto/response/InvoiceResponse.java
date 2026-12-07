package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import com.yashwanth.librarymanagement.modules.procurement.entity.InvoiceStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record InvoiceResponse(UUID id, String invoiceNumber, UUID purchaseOrderId, String orderNumber,
        LocalDate invoiceDate, LocalDate dueDate, BigDecimal totalAmount, InvoiceStatus status, String recordedBy,
        String paidBy, Instant paidAt, List<InvoiceItemResponse> items) {}
