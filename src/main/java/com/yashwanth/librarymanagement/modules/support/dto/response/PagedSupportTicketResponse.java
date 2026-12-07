package com.yashwanth.librarymanagement.modules.support.dto.response;

import java.util.List;

public record PagedSupportTicketResponse(
        List<SupportTicketResponse> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
