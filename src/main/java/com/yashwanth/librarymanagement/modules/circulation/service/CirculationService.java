package com.yashwanth.librarymanagement.modules.circulation.service;

import com.yashwanth.librarymanagement.modules.circulation.dto.request.IssueBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.request.RenewBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.request.ReturnBookRequest;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationDetailsResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.CirculationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.circulation.dto.response.PagedCirculationResponse;
import com.yashwanth.librarymanagement.modules.circulation.entity.CirculationStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface CirculationService {
    CirculationResponse issue(IssueBookRequest request, String actor);
    CirculationResponse returnBook(ReturnBookRequest request, String actor);
    CirculationResponse renew(RenewBookRequest request, String actor);
    PagedCirculationResponse search(String query, UUID memberId, UUID bookId, String barcode, LocalDate issueDate,
            LocalDate returnDate, CirculationStatus status, Boolean overdue, Boolean includeDeleted, Pageable pageable);
    CirculationDetailsResponse get(UUID id);
    List<CirculationResponse> getByMember(UUID memberId);
    List<CirculationResponse> getByBook(UUID bookId);
    PagedCirculationResponse overdue(Pageable pageable);
    CirculationStatisticsResponse statistics();
}
