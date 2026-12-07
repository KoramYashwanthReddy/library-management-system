package com.yashwanth.librarymanagement.modules.vendor.dto.response;

import java.util.List;

public record PagedVendorResponse(List<VendorResponse> content, int page, int size, long totalElements,
        int totalPages, boolean last) {}
