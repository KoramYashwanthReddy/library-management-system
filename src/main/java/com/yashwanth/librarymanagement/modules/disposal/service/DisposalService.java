package com.yashwanth.librarymanagement.modules.disposal.service;

import com.yashwanth.librarymanagement.modules.disposal.dto.request.ApprovalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.CompleteDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.CreateDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.request.UpdateDisposalRequest;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalCertificateResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalReportResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.DisposalResponse;
import com.yashwanth.librarymanagement.modules.disposal.dto.response.PagedDisposalResponse;
import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface DisposalService {
    DisposalResponse create(CreateDisposalRequest request, String actor);
    PagedDisposalResponse search(String query, DisposalStatus status, UUID branchId, String requestedBy,
            String approvedBy, LocalDate from, LocalDate to, Pageable pageable);
    DisposalResponse get(UUID id);
    DisposalResponse update(UUID id, UpdateDisposalRequest request, String actor);
    void delete(UUID id, String actor);
    DisposalResponse submit(UUID id, String actor);
    DisposalResponse approve(UUID id, ApprovalRequest request, String actor);
    DisposalResponse reject(UUID id, ApprovalRequest request, String actor);
    DisposalResponse complete(UUID id, CompleteDisposalRequest request, String actor);
    DisposalResponse cancel(UUID id, String actor);
    List<DisposalCertificateResponse> certificates(UUID requestId);
    DisposalReportResponse report();
}
