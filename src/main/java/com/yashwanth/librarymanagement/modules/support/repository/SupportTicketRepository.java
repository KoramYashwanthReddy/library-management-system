package com.yashwanth.librarymanagement.modules.support.repository;

import com.yashwanth.librarymanagement.modules.support.entity.SupportTicket;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketStatus;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, UUID>, JpaSpecificationExecutor<SupportTicket> {
    Optional<SupportTicket> findByIdAndRequesterUsername(UUID id, String requesterUsername);

    long countByStatus(SupportTicketStatus status);

    Page<SupportTicket> findByRequesterUsername(String requesterUsername, Pageable pageable);
}
