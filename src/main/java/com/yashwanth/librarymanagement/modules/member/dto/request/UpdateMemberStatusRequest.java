package com.yashwanth.librarymanagement.modules.member.dto.request;

import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateMemberStatusRequest(
        @NotNull MembershipStatus status,
        @Size(max = 1500) String remarks) {}
