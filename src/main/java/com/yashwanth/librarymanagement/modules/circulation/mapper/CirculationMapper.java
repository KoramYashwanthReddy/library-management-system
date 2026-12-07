package com.yashwanth.librarymanagement.modules.circulation.mapper;

import com.yashwanth.librarymanagement.modules.book.mapper.BookMapper;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationDetailsResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationSummaryResponse;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationTransaction;
import com.yashwanth.librarymanagement.modules.inventory.mapper.BookCopyMapper;
import com.yashwanth.librarymanagement.modules.member.mapper.MemberMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CirculationMapper {
    private final BookCopyMapper bookCopyMapper;
    private final BookMapper bookMapper;
    private final MemberMapper memberMapper;

    public CirculationResponse toResponse(CirculationTransaction transaction) {
        return new CirculationResponse(transaction.getId(), transaction.getTransactionNumber(),
                bookCopyMapper.toSummary(transaction.getBookCopy()), bookMapper.toSummary(transaction.getBook()),
                memberMapper.toSummary(transaction.getMember()), transaction.getIssuedBy(), transaction.getReturnedTo(),
                transaction.getIssueDate(), transaction.getDueDate(), transaction.getReturnDate(),
                transaction.getRenewCount(), transaction.getMaximumRenewLimit(), transaction.getTransactionStatus(),
                transaction.getFineAmount(), transaction.getLostBookCharge(), transaction.getDamageCharge(),
                transaction.isDeleted(), transaction.getCreatedAt(), transaction.getUpdatedAt());
    }

    public CirculationDetailsResponse toDetails(CirculationTransaction transaction) {
        return new CirculationDetailsResponse(transaction.getId(), transaction.getTransactionNumber(),
                bookCopyMapper.toSummary(transaction.getBookCopy()), bookMapper.toSummary(transaction.getBook()),
                memberMapper.toSummary(transaction.getMember()), transaction.getIssuedBy(), transaction.getReturnedTo(),
                transaction.getIssueDate(), transaction.getDueDate(), transaction.getReturnDate(),
                transaction.getRenewCount(), transaction.getMaximumRenewLimit(), transaction.getTransactionStatus(),
                transaction.getIssueRemarks(), transaction.getReturnRemarks(), transaction.getFineAmount(),
                transaction.getLostBookCharge(), transaction.getDamageCharge(), transaction.isDeleted(),
                transaction.getCreatedAt(), transaction.getUpdatedAt(), transaction.getCreatedBy(), transaction.getUpdatedBy());
    }

    public CirculationSummaryResponse toSummary(CirculationTransaction transaction) {
        return new CirculationSummaryResponse(transaction.getId(), transaction.getTransactionNumber(),
                transaction.getBook().getTitle(), transaction.getBookCopy().getBarcode(), transaction.getMember().getFullName(),
                transaction.getIssueDate(), transaction.getDueDate(), transaction.getTransactionStatus());
    }
}
