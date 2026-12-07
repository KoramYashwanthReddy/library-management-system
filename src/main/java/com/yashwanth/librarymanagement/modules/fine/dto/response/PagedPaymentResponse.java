package com.yashwanth.librarymanagement.modules.fine.dto.response;

import java.util.List;

public record PagedPaymentResponse(
        List<PaymentResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
