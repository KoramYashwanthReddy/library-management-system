package com.yashwanth.librarymanagement.modules.member.dto.response;

import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import java.util.Map;

public record MemberStatisticsResponse(
        long totalMembers,
        long activeMembers,
        long inactiveMembers,
        long expiredMembers,
        long blockedMembers,
        Map<MemberType, Long> membersByType,
        long newRegistrations,
        long membershipRenewals) {}
