package com.yashwanth.librarymanagement.modules.disposal.mapper;

import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalApprovalResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalItemResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalRecordResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalResponse;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalApproval;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalItem;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRecord;
import com.yashwanth.librarymanagement.modules.disposal.entity.BookDisposalRequest;
import org.springframework.stereotype.Component;

@Component
public class DisposalMapper {
    public DisposalResponse toResponse(BookDisposalRequest request) {
        return new DisposalResponse(request.getId(), request.getRequestNumber(), request.getBranch().getId(),
                request.getBranch().getBranchName(), request.getRequestedBy().getId(), request.getRequestedBy().getUsername(),
                request.getRequestDate(), request.getStatus(), request.getRemarks(), request.getApprovalDate(),
                request.getApprovedBy(), request.getCompletedDate(), request.getCompletedBy(), request.getCreatedAt(),
                request.getUpdatedAt(), request.getItems().stream().map(this::toResponse).toList(),
                request.getApprovals().stream().map(this::toResponse).toList(),
                request.getRecords().stream().map(this::toResponse).toList());
    }

    public DisposalItemResponse toResponse(BookDisposalItem item) {
        return new DisposalItemResponse(item.getId(), item.getBookCopy().getId(), item.getBook().getId(),
                item.getBook().getTitle(), item.getIsbn(), item.getAccessionNumber(), item.getCondition(),
                item.getReason().getId(), item.getReason().getName(), item.getReason().getReasonType(),
                item.getEstimatedValue(), item.getRemarks());
    }

    public DisposalApprovalResponse toResponse(BookDisposalApproval approval) {
        return new DisposalApprovalResponse(approval.getId(), approval.getApprover().getId(), approval.getApprover().getUsername(),
                approval.getApprovalStatus(), approval.getApprovalDate(), approval.getComments());
    }

    public DisposalRecordResponse toResponse(BookDisposalRecord record) {
        return new DisposalRecordResponse(record.getId(), record.getBookCopy().getId(), record.getBookCopy().getInventoryNumber(),
                record.getDisposalMethod().getId(), record.getDisposalMethod().getName(), record.getDisposalMethod().getMethodType(),
                record.getDisposedDate(), record.getDisposedBy(), record.getFinalValue(), record.getCertificateNumber(),
                record.getRemarks());
    }
}
