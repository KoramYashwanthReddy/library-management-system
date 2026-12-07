package com.yashwanth.librarymanagement.modules.reservation.mapper;

import com.yashwanth.librarymanagement.modules.book.mapper.BookMapper;
import com.yashwanth.librarymanagement.modules.inventory.mapper.BookCopyMapper;
import com.yashwanth.librarymanagement.modules.member.mapper.MemberMapper;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationDetailsResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationSummaryResponse;
import com.yashwanth.librarymanagement.modules.reservation.entity.Reservation;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ReservationMapper {
    private final MemberMapper memberMapper;
    private final BookMapper bookMapper;
    private final BookCopyMapper bookCopyMapper;

    public ReservationResponse toResponse(Reservation reservation) {
        return new ReservationResponse(reservation.getId(), reservation.getReservationNumber(),
                memberMapper.toSummary(reservation.getMember()), bookMapper.toSummary(reservation.getBook()),
                reservation.getAllocatedBookCopy() == null ? null : bookCopyMapper.toSummary(reservation.getAllocatedBookCopy()),
                reservation.getQueuePosition(), reservation.getReservationDate(), reservation.getReservationExpiryDate(),
                reservation.getAllocationDate(), reservation.getCollectedDate(), reservation.getCancellationDate(),
                reservation.getStatus(), reservation.getPriority(), reservation.getRemarks(), reservation.isDeleted(),
                reservation.getCreatedAt(), reservation.getUpdatedAt());
    }

    public ReservationDetailsResponse toDetails(Reservation reservation) {
        return new ReservationDetailsResponse(reservation.getId(), reservation.getReservationNumber(),
                memberMapper.toSummary(reservation.getMember()), bookMapper.toSummary(reservation.getBook()),
                reservation.getAllocatedBookCopy() == null ? null : bookCopyMapper.toSummary(reservation.getAllocatedBookCopy()),
                reservation.getQueuePosition(), reservation.getReservationDate(), reservation.getReservationExpiryDate(),
                reservation.getAllocationDate(), reservation.getCollectedDate(), reservation.getCancellationDate(),
                reservation.getStatus(), reservation.getPriority(), reservation.getRemarks(), reservation.isDeleted(),
                reservation.getCreatedAt(), reservation.getUpdatedAt(), reservation.getCreatedBy(), reservation.getUpdatedBy());
    }

    public ReservationSummaryResponse toSummary(Reservation reservation) {
        return new ReservationSummaryResponse(reservation.getId(), reservation.getReservationNumber(),
                reservation.getMember().getFullName(), reservation.getBook().getTitle(), reservation.getQueuePosition(),
                reservation.getReservationDate(), reservation.getStatus());
    }
}
