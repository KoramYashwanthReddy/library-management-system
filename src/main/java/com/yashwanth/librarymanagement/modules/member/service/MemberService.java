package com.yashwanth.librarymanagement.modules.member.service;

import com.yashwanth.librarymanagement.modules.member.dto.request.CreateMemberRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.RenewMembershipRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.UpdateMemberRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.UpdateMemberStatusRequest;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberStatisticsResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.PagedMemberResponse;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface MemberService {
    MemberResponse register(CreateMemberRequest request, String actor);

    PagedMemberResponse search(String query, String department, String course, MembershipStatus status,
            MemberType memberType, Boolean includeDeleted, Pageable pageable);

    MemberResponse get(UUID id);

    MemberResponse getOwnProfile(String username);

    MemberResponse update(UUID id, UpdateMemberRequest request, String actor);

    MemberResponse updateOwnProfile(UpdateMemberRequest request, String username);

    void delete(UUID id, String actor);

    MemberResponse restore(UUID id, String actor);

    MemberResponse updateStatus(UUID id, UpdateMemberStatusRequest request, String actor);

    MemberResponse renew(UUID id, RenewMembershipRequest request, String actor);

    MemberStatisticsResponse statistics();
}
