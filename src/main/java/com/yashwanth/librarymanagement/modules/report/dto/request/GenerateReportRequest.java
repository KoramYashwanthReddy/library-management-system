package com.yashwanth.librarymanagement.modules.report.dto.request;

import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentStatus;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.report.entity.ExportFormat;
import com.yashwanth.librarymanagement.modules.report.entity.ReportType;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

public record GenerateReportRequest(
        @NotNull ReportType reportType,
        @NotNull ExportFormat exportFormat,
        @NotBlank @Size(max = 180) String reportName,
        LocalDate dateFrom,
        LocalDate dateTo,
        UUID bookId,
        UUID categoryId,
        UUID authorId,
        UUID publisherId,
        UUID memberId,
        String department,
        MemberType memberType,
        CirculationStatus circulationStatus,
        ReservationStatus reservationStatus,
        FineStatus fineStatus,
        PaymentStatus paymentStatus,
        @Size(max = 120) String libraryBranch,
        boolean detailed) {}
