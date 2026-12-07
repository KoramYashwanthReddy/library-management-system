package com.yashwanth.librarymanagement.modules.inventoryaudit.dto.response;

import java.util.List;

public record PagedInventoryAuditResponse(List<InventoryAuditResponse> content, int page, int size,
        long totalElements, int totalPages, boolean last) {}
