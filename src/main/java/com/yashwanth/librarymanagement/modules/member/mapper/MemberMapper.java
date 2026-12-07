package com.yashwanth.librarymanagement.modules.member.mapper;

import com.yashwanth.librarymanagement.modules.member.dto.response.MemberResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberSummaryResponse;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import org.springframework.stereotype.Component;

@Component
public class MemberMapper {
    public MemberResponse toResponse(Member member) {
        return new MemberResponse(member.getId(), member.getMembershipNumber(), member.getMemberCode(),
                member.getUser() == null ? null : member.getUser().getId(), member.getMemberType(),
                member.getFirstName(), member.getMiddleName(), member.getLastName(), member.getFullName(),
                member.getGender(), member.getDateOfBirth(), member.getEmail(), member.getPhoneNumber(),
                member.getAlternatePhone(), member.getAddress(), member.getCity(), member.getState(),
                member.getCountry(), member.getPostalCode(), member.getDepartment(), member.getCourse(),
                member.getYearSemester(), member.getEmployeeId(), member.getAdmissionNumber(),
                member.getMembershipStartDate(), member.getMembershipExpiryDate(), member.getMaximumBorrowLimit(),
                member.getCurrentBorrowCount(), member.getOutstandingFineAmount(), member.getStatus(),
                member.getPhotoUrl(), member.getRemarks(), member.isDeleted(), member.getCreatedAt(),
                member.getUpdatedAt(), member.getCreatedBy(), member.getUpdatedBy());
    }

    public MemberSummaryResponse toSummary(Member member) {
        return new MemberSummaryResponse(member.getId(), member.getMembershipNumber(), member.getMemberCode(),
                member.getFullName(), member.getEmail(), member.getMemberType(), member.getStatus());
    }
}
