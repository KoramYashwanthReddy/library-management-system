package com.yashwanth.librarymanagement.modules.fine.service;

import com.yashwanth.librarymanagement.modules.fine.dto.request.CreateFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.request.PaymentRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.request.UpdateFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.request.WaiveFineRequest;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineDetailsResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.FineStatisticsResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PagedFineResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PagedPaymentResponse;
import com.yashwanth.librarymanagement.modules.fine.dto.response.PaymentResponse;
import com.yashwanth.librarymanagement.modules.fine.entity.FineStatus;
import com.yashwanth.librarymanagement.modules.fine.entity.FineType;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentMethod;
import com.yashwanth.librarymanagement.modules.fine.entity.PaymentStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface FineService {
    FineResponse create(CreateFineRequest request, String actor);
    PagedFineResponse searchFines(String query, UUID memberId, UUID bookId, FineStatus fineStatus, FineType fineType,
            PaymentStatus paymentStatus, LocalDate fromDate, LocalDate toDate, Boolean includeDeleted, Pageable pageable);
    FineDetailsResponse getFine(UUID id);
    FineResponse update(UUID id, UpdateFineRequest request, String actor);
    FineResponse waive(UUID id, WaiveFineRequest request, String actor);
    FineResponse cancel(UUID id, String actor);
    PaymentResponse collectPayment(PaymentRequest request, String actor);
    PagedPaymentResponse searchPayments(String query, UUID memberId, UUID fineId, PaymentMethod method,
            LocalDate fromDate, LocalDate toDate, Pageable pageable);
    PaymentResponse getPayment(UUID id);
    List<FineResponse> getByMember(UUID memberId);
    FineStatisticsResponse statistics();
}
