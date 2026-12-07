package com.yashwanth.librarymanagement.modules.disposal.dto.response;

import com.yashwanth.librarymanagement.modules.disposal.entity.DisposalMethodType;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record DisposalRecordResponse(UUID id, UUID bookCopyId, String accessionNumber, UUID methodId,
        String methodName, DisposalMethodType methodType, LocalDate disposedDate, String disposedBy,
        BigDecimal finalValue, String certificateNumber, String remarks) {}
