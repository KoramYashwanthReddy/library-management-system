package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseOrderStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record PurchaseOrderResponse(UUID id, String orderNumber, UUID purchaseRequestId, String requestNumber,
        UUID vendorId, String vendorName, LocalDate orderDate, LocalDate expectedDeliveryDate, BigDecimal subtotal,
        BigDecimal tax, BigDecimal discount, BigDecimal totalAmount, PurchaseOrderStatus status, Instant createdAt,
        Instant updatedAt, List<PurchaseOrderItemResponse> items) {}
