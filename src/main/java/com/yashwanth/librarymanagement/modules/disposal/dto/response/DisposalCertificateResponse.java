package com.yashwanth.librarymanagement.modules.disposal.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DisposalCertificateResponse(String certificateNumber, String requestNumber, String bookTitle,
        String isbn, String accessionNumber, String branchName, String reason, String method, String approver,
        String disposedBy, LocalDate disposedDate, BigDecimal finalValue, String digitalSignature,
        String qrCodePayload) {}
