package com.yashwanth.librarymanagement.modules.member.dto.response;

import java.util.List;

public record PagedMemberResponse(
        List<MemberResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
