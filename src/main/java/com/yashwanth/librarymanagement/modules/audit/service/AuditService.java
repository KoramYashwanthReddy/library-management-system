package com.yashwanth.librarymanagement.modules.audit.service;

import com.yashwanth.librarymanagement.modules.audit.dto.request.AuditSearchRequest;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditExportResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditLogResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.AuditStatisticsResponse;
import com.yashwanth.librarymanagement.modules.audit.dto.response.PagedAuditResponse;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface AuditService {
    void record(AuditEvent event);

    PagedAuditResponse search(AuditSearchRequest request, Pageable pageable);

    AuditLogResponse get(UUID id);

    PagedAuditResponse byModule(String module, Pageable pageable);

    PagedAuditResponse byUser(UUID userId, Pageable pageable);

    PagedAuditResponse security(Pageable pageable);

    AuditStatisticsResponse statistics();

    AuditExportResponse export(AuditSearchRequest request);
}
