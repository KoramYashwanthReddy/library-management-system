package com.yashwanth.librarymanagement.modules.member.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.member.dto.request.CreateMemberRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.RenewMembershipRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.UpdateMemberRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.UpdateMemberStatusRequest;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberStatisticsResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.PagedMemberResponse;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import com.yashwanth.librarymanagement.modules.member.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/members")
@Tag(name = "Members", description = "Library member lifecycle management")
@SecurityRequirement(name = "bearer-jwt")
public class MemberController {
    private final MemberService memberService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Register member")
    public ApiResponse<MemberResponse> register(@Valid @RequestBody CreateMemberRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.register(request, actor.getUsername()), "Member registered",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Search members")
    public ApiResponse<PagedMemberResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String course,
            @RequestParam(required = false) MembershipStatus status,
            @RequestParam(required = false) MemberType memberType,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "fullName") String sortBy,
            @RequestParam(defaultValue = "ASC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.search(query, department, course, status, memberType,
                includeDeleted, PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('MEMBER')")
    @Operation(summary = "View own member profile")
    public ApiResponse<MemberResponse> me(@AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.getOwnProfile(actor.getUsername()), servletRequest.getRequestURI());
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('MEMBER')")
    @Operation(summary = "Update own member profile contact fields")
    public ApiResponse<MemberResponse> updateMe(@RequestBody UpdateMemberRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.updateOwnProfile(request, actor.getUsername()),
                "Member profile updated", servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View member statistics")
    public ApiResponse<MemberStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.statistics(), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View member")
    public ApiResponse<MemberResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Update member")
    public ApiResponse<MemberResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateMemberRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.update(id, request, actor.getUsername()), "Member updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Soft-delete member")
    public ApiResponse<Void> delete(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        memberService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Member deleted", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Restore member")
    public ApiResponse<MemberResponse> restore(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.restore(id, actor.getUsername()), "Member restored",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "Change member status")
    public ApiResponse<MemberResponse> updateStatus(@PathVariable UUID id,
            @Valid @RequestBody UpdateMemberStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.updateStatus(id, request, actor.getUsername()),
                "Member status changed", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/renew")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SYSTEM_ADMIN','ADMIN','LIBRARIAN')")
    @Operation(summary = "Renew membership")
    public ApiResponse<MemberResponse> renew(@PathVariable UUID id, @Valid @RequestBody RenewMembershipRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(memberService.renew(id, request, actor.getUsername()), "Membership renewed",
                servletRequest.getRequestURI());
    }
}
