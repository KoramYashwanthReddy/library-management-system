package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import com.yashwanth.librarymanagement.modules.procurement.entity.Priority;
import com.yashwanth.librarymanagement.modules.procurement.entity.PurchaseRequestStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record PurchaseRequestResponse(UUID id, String requestNumber, UUID requestedById, String requestedBy,
        UUID branchId, String branchName, LocalDate requestDate, String justification, Priority priority,
        PurchaseRequestStatus status, LocalDate expectedDeliveryDate, String remarks, String approvedBy,
        Instant approvedAt, String rejectionReason, Instant createdAt, Instant updatedAt,
        List<PurchaseRequestItemResponse> items) {}
