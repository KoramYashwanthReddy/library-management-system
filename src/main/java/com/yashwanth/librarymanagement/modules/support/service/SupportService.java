package com.yashwanth.librarymanagement.modules.support.service;

import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.support.dto.request.CreateSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.request.UpdateOwnSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.request.UpdateSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.response.PagedSupportTicketResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportDocumentationResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportFaqResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportServiceStatusResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportTicketResponse;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface SupportService {
    List<SupportFaqResponse> faqs();

    SupportServiceStatusResponse status();

    SupportDocumentationResponse documentation();

    byte[] exportTickets(String query, SupportTicketStatus status, String requesterRole, String requesterUsername);

    SupportTicketResponse create(CreateSupportTicketRequest request, CustomUserDetails actor);

    PagedSupportTicketResponse search(String query, SupportTicketStatus status, String requesterRole,
            String requesterUsername, Pageable pageable);

    PagedSupportTicketResponse myTickets(CustomUserDetails actor, Pageable pageable);

    SupportTicketResponse get(UUID id, CustomUserDetails actor);

    SupportTicketResponse updateOwn(UUID id, UpdateOwnSupportTicketRequest request, CustomUserDetails actor);

    SupportTicketResponse update(UUID id, UpdateSupportTicketRequest request, String actor);
}
