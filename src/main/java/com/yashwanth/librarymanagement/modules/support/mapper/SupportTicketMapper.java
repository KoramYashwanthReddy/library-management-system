package com.yashwanth.librarymanagement.modules.support.mapper;

import com.yashwanth.librarymanagement.modules.support.dto.response.PagedSupportTicketResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportTicketResponse;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicket;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

@Component
public class SupportTicketMapper {
    public SupportTicketResponse toResponse(SupportTicket ticket) {
        return new SupportTicketResponse(ticket.getId(), ticket.getTicketNumber(), ticket.getCategory(),
                ticket.getSubject(), ticket.getDescription(), ticket.getStatus(), ticket.getPriority(),
                ticket.getRequesterUsername(), ticket.getRequesterName(), ticket.getRequesterEmail(),
                ticket.getRequesterRole(), ticket.getAssignedTo(), ticket.getResolution(), ticket.getCreatedAt(),
                ticket.getUpdatedAt(), ticket.getResolvedAt());
    }

    public PagedSupportTicketResponse toPagedResponse(Page<SupportTicket> page) {
        return new PagedSupportTicketResponse(page.getContent().stream().map(this::toResponse).toList(),
                page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isFirst(),
                page.isLast());
    }
}
