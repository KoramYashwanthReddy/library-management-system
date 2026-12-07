package com.yashwanth.librarymanagement.modules.fine.mapper;

import com.yashwanth.librarymanagement.modules.fine.dto.response.FineDetailsResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PaymentResponse;
import com.yashwanth.librarymanagement.modules.fine.entity.Fine;
import com.yashwanth.librarymanagement.modules.fine.entity.Payment;
import com.yashwanth.librarymanagement.modules.inventory.mapper.BookCopyMapper;
import com.yashwanth.librarymanagement.modules.member.mapper.MemberMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class FineMapper {
    private final MemberMapper memberMapper;
    private final BookCopyMapper bookCopyMapper;

    public FineResponse toResponse(Fine fine) {
        return new FineResponse(fine.getId(), fine.getFineNumber(), memberMapper.toSummary(fine.getMember()),
                fine.getCirculationTransaction() == null ? null : fine.getCirculationTransaction().getId(),
                fine.getBookCopy() == null ? null : fine.getBookCopy().getId(), fine.getFineType(), fine.getReason(),
                fine.getAmount(), fine.getDiscountAmount(), fine.getWaiverAmount(), fine.getPaidAmount(),
                fine.getOutstandingAmount(), fine.getPaymentStatus(), fine.getFineStatus(), fine.getDueDate(),
                fine.getPaidDate(), fine.isDeleted(), fine.getCreatedAt(), fine.getUpdatedAt());
    }

    public FineDetailsResponse toDetails(Fine fine) {
        return new FineDetailsResponse(fine.getId(), fine.getFineNumber(), memberMapper.toSummary(fine.getMember()),
                fine.getCirculationTransaction() == null ? null : fine.getCirculationTransaction().getId(),
                fine.getBookCopy() == null ? null : bookCopyMapper.toSummary(fine.getBookCopy()), fine.getFineType(),
                fine.getReason(), fine.getAmount(), fine.getDiscountAmount(), fine.getWaiverAmount(), fine.getPaidAmount(),
                fine.getOutstandingAmount(), fine.getPaymentStatus(), fine.getFineStatus(), fine.getDueDate(),
                fine.getPaidDate(), fine.getRemarks(), fine.isDeleted(), fine.getCreatedAt(), fine.getUpdatedAt(),
                fine.getCreatedBy(), fine.getUpdatedBy());
    }

    public PaymentResponse toPaymentResponse(Payment payment) {
        return new PaymentResponse(payment.getId(), payment.getPaymentNumber(), payment.getFine().getFineNumber(),
                memberMapper.toSummary(payment.getMember()), payment.getAmount(), payment.getPaymentMethod(),
                payment.getTransactionReference(), payment.getPaymentDate(), payment.getCollectedBy(),
                payment.getReceiptNumber(), payment.getRemarks(), payment.getCreatedAt(), payment.getUpdatedAt());
    }
}
