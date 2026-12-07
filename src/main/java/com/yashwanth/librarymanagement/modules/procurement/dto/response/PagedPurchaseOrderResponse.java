package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import java.util.List;

public record PagedPurchaseOrderResponse(List<PurchaseOrderResponse> content, int page, int size,
        long totalElements, int totalPages, boolean last) {}
