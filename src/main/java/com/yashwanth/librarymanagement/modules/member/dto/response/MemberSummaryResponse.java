package com.yashwanth.librarymanagement.modules.member.dto.response;

import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import java.util.UUID;

public record MemberSummaryResponse(
        UUID id,
        String membershipNumber,
        String memberCode,
        String fullName,
        String email,
        MemberType memberType,
        MembershipStatus status) {}
