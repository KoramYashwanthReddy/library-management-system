package com.yashwanth.librarymanagement.modules.procurement.dto.response;

import java.util.List;

public record PagedPurchaseRequestResponse(List<PurchaseRequestResponse> content, int page, int size,
        long totalElements, int totalPages, boolean last) {}
