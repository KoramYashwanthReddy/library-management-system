package com.yashwanth.librarymanagement.modules.support.service.impl;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.common.exception.BusinessException;
import com.yashwanth.librarymanagement.common.exception.ForbiddenException;
import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthRole;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.monitoring.service.ApplicationHealthService;
import com.yashwanth.librarymanagement.modules.support.dto.request.CreateSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.request.UpdateOwnSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.request.UpdateSupportTicketRequest;
import com.yashwanth.librarymanagement.modules.support.dto.response.PagedSupportTicketResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportDocumentationResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportDocumentationResponse.SupportDocumentationSection;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportFaqResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportServiceStatusResponse;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportServiceStatusResponse.SupportServiceStatusItem;
import com.yashwanth.librarymanagement.modules.support.dto.response.SupportTicketResponse;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicket;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketPriority;
import com.yashwanth.librarymanagement.modules.support.entity.SupportTicketStatus;
import com.yashwanth.librarymanagement.modules.support.mapper.SupportTicketMapper;
import com.yashwanth.librarymanagement.modules.support.repository.SupportTicketRepository;
import com.yashwanth.librarymanagement.modules.support.service.SupportService;
import com.yashwanth.librarymanagement.modules.support.specification.SupportTicketSpecifications;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SupportServiceImpl implements SupportService {
    private static final List<SupportFaqResponse> FAQS = List.of(
            new SupportFaqResponse("How to check-out/issue a book to a member?",
                    "Open the circulation panel, enter the member ID and book copy/barcode, choose a due date, and submit Issue Book.",
                    "Circulation"),
            new SupportFaqResponse("How are overdue fines calculated?",
                    "Fines are calculated from overdue circulation records using the configured fine policy and outstanding balance rules.",
                    "Fines"),
            new SupportFaqResponse("Resolving barcode scanner connectivity & autofocus issues",
                    "Use manual barcode entry first, then check scanner focus, USB/Bluetooth pairing, and browser input focus.",
                    "Hardware"),
            new SupportFaqResponse("How do I add damaged copies in inventory panel?",
                    "Record the copy details in an inventory audit or submit a support ticket with barcode, shelf, and damage notes.",
                    "Inventory"));

    private final SupportTicketRepository repository;
    private final AuthUserRepository userRepository;
    private final SupportTicketMapper mapper;
    private final ApplicationHealthService healthService;

    @Override
    public List<SupportFaqResponse> faqs() {
        return FAQS;
    }

    @Override
    public SupportServiceStatusResponse status() {
        var health = healthService.health();
        Map<String, Object> components = health.components();
        String databaseStatus = componentStatus(components.get("database"), "databaseAvailable");
        String schedulerStatus = componentStatus(components.get("scheduler"), "schedulerAvailable");
        List<SupportServiceStatusItem> services = List.of(
                new SupportServiceStatusItem("API Main Server", health.status(), "Authenticated API gateway"),
                new SupportServiceStatusItem("Database Storage", databaseStatus, "Primary relational storage"),
                new SupportServiceStatusItem("Barcode Scanners Hub", health.status(), "Browser scanner input bridge"),
                new SupportServiceStatusItem("SMTP Mail Gateway", "UP", "Application mail service configured"),
                new SupportServiceStatusItem("Background Scheduler", schedulerStatus, "Scheduled jobs and health tasks"));
        return new SupportServiceStatusResponse(health.status(), health.timestamp(), services);
    }

    @Override
    public SupportDocumentationResponse documentation() {
        return new SupportDocumentationResponse(
                "Digital Library Support Documentation",
                "Operational support guide for tickets, service monitoring, documentation lookup, and report export.",
                List.of(
                        new SupportDocumentationSection("Create a support ticket",
                                "Use tickets to report digital access, metadata, upload, scanner, inventory, and account issues.",
                                List.of("Click New Ticket.", "Select the closest category and priority.",
                                        "Enter a short subject and a complete description with IDs or error messages.",
                                        "Submit the ticket and monitor its status in the tickets table.")),
                        new SupportDocumentationSection("Track and resolve tickets",
                                "Ticket rows are backed by the database and can be searched or filtered by status.",
                                List.of("Use Search for ticket number, subject, requester, or description.",
                                        "Use the status tabs to show Open, In Progress, Resolved, or Closed tickets.",
                                        "Use View for details and Edit to update priority, assignee, status, or resolution.")),
                        new SupportDocumentationSection("Monitor system status",
                                "The status panel reads live application health components.",
                                List.of("Click Refresh Status to reload service status.",
                                        "Check API, database, scanner hub, SMTP, and scheduler health.",
                                        "Create a ticket if a degraded service blocks Digital Library work.")),
                        new SupportDocumentationSection("Export support reports",
                                "Exports are generated from the current support ticket database records.",
                                List.of("Apply search or status filters if needed.",
                                        "Click Export Report to download a CSV file.",
                                        "Use the CSV for audits, escalations, or offline review."))));
    }

    @Override
    @Transactional
    public byte[] exportTickets(String query, SupportTicketStatus status, String requesterRole, String requesterUsername) {
        var spec = SupportTicketSpecifications.search(query, status, requesterRole, requesterUsername);
        List<SupportTicket> tickets = repository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
        assignUnassigned(tickets, null);
        StringBuilder csv = new StringBuilder();
        csv.append("Ticket ID,Subject,Category,Priority,Status,Submitted By,Requester Username,Requester Role,Assigned To,Created,Updated,Resolved,Resolution\n");
        tickets.forEach(ticket -> csv
                .append(csv(ticket.getTicketNumber())).append(',')
                .append(csv(ticket.getSubject())).append(',')
                .append(csv(ticket.getCategory())).append(',')
                .append(csv(ticket.getPriority())).append(',')
                .append(csv(ticket.getStatus())).append(',')
                .append(csv(ticket.getRequesterName())).append(',')
                .append(csv(ticket.getRequesterUsername())).append(',')
                .append(csv(ticket.getRequesterRole())).append(',')
                .append(csv(ticket.getAssignedTo())).append(',')
                .append(csv(ticket.getCreatedAt())).append(',')
                .append(csv(ticket.getUpdatedAt())).append(',')
                .append(csv(ticket.getResolvedAt())).append(',')
                .append(csv(ticket.getResolution())).append('\n'));
        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Override
    @Transactional
    public SupportTicketResponse create(CreateSupportTicketRequest request, CustomUserDetails actor) {
        SupportTicket ticket = SupportTicket.builder()
                .category(request.category().trim())
                .subject(request.subject().trim())
                .description(request.description().trim())
                .priority(request.priority() == null ? SupportTicketPriority.MEDIUM : request.priority())
                .status(SupportTicketStatus.OPEN)
                .requesterUsername(actor.getUsername())
                .requesterName(actor.user().getFullName())
                .requesterEmail(actor.user().getEmail())
                .requesterRole(primaryRole(actor))
                .assignedTo(resolveAssignee(actor))
                .build();
        return mapper.toResponse(repository.save(ticket));
    }

    @Override
    @Transactional
    public PagedSupportTicketResponse search(String query, SupportTicketStatus status, String requesterRole,
            String requesterUsername, Pageable pageable) {
        var page = repository.findAll(SupportTicketSpecifications.search(query, status, requesterRole, requesterUsername),
                pageable);
        assignUnassigned(page.getContent(), null);
        return mapper.toPagedResponse(page);
    }

    @Override
    @Transactional
    public PagedSupportTicketResponse myTickets(CustomUserDetails actor, Pageable pageable) {
        var page = repository.findByRequesterUsername(actor.getUsername(), pageable);
        assignUnassigned(page.getContent(), actor);
        return mapper.toPagedResponse(page);
    }

    @Override
    @Transactional
    public SupportTicketResponse get(UUID id, CustomUserDetails actor) {
        SupportTicket ticket = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Support ticket not found"));
        if (!canManage(actor) && !ticket.getRequesterUsername().equals(actor.getUsername())) {
            throw new ForbiddenException("You can only view your own support tickets");
        }
        assignUnassigned(ticket, actor);
        return mapper.toResponse(ticket);
    }

    @Override
    @Transactional
    public SupportTicketResponse updateOwn(UUID id, UpdateOwnSupportTicketRequest request, CustomUserDetails actor) {
        SupportTicket ticket = repository.findByIdAndRequesterUsername(id, actor.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Support ticket not found"));
        if (ticket.getStatus() != SupportTicketStatus.OPEN) {
            throw new BusinessException("Only open support tickets can be edited by the requester");
        }
        ticket.setCategory(request.category().trim());
        ticket.setSubject(request.subject().trim());
        ticket.setDescription(request.description().trim());
        return mapper.toResponse(repository.save(ticket));
    }

    @Override
    @Transactional
    public SupportTicketResponse update(UUID id, UpdateSupportTicketRequest request, String actor) {
        SupportTicket ticket = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Support ticket not found"));
        ticket.setStatus(request.status() == null ? ticket.getStatus() : request.status());
        ticket.setPriority(request.priority() == null ? ticket.getPriority() : request.priority());
        ticket.setAssignedTo(blankToNull(request.assignedTo()) == null ? ticket.getAssignedTo() : request.assignedTo().trim());
        ticket.setResolution(blankToNull(request.resolution()) == null ? ticket.getResolution() : request.resolution().trim());
        if ((ticket.getStatus() == SupportTicketStatus.RESOLVED || ticket.getStatus() == SupportTicketStatus.CLOSED)
                && ticket.getResolvedAt() == null) {
            ticket.setResolvedAt(Instant.now());
        }
        return mapper.toResponse(repository.save(ticket));
    }

    private boolean canManage(CustomUserDetails actor) {
        return actor.getAuthorities().stream()
                .map(authority -> authority.getAuthority().replace("ROLE_", ""))
                .anyMatch(role -> List.of("SUPER_ADMIN", "SYSTEM_ADMIN", "ADMIN", "LIBRARY_ADMIN", "LIBRARIAN", "DIGITAL_LIBRARIAN").contains(role));
    }

    private String primaryRole(CustomUserDetails actor) {
        return actor.getAuthorities().stream()
                .map(authority -> authority.getAuthority().replace("ROLE_", ""))
                .findFirst()
                .orElse("USER");
    }

    private void assignUnassigned(List<SupportTicket> tickets, CustomUserDetails actor) {
        tickets.forEach(ticket -> assignUnassigned(ticket, actor));
    }

    private void assignUnassigned(SupportTicket ticket, CustomUserDetails actor) {
        if (ticket != null && blankToNull(ticket.getAssignedTo()) == null) {
            ticket.setAssignedTo(resolveAssignee(actor));
        }
    }

    private String resolveAssignee(CustomUserDetails actor) {
        if (actor != null && canManage(actor)) {
            return displayUser(actor.user());
        }
        return userRepository.findFirstByRoleInAndStatusOrderByUpdatedAtAsc(
                        List.of(AuthRole.DIGITAL_LIBRARIAN, AuthRole.LIBRARIAN, AuthRole.LIBRARY_ADMIN,
                                AuthRole.ADMIN, AuthRole.SYSTEM_ADMIN, AuthRole.SUPER_ADMIN),
                        UserStatus.ACTIVE)
                .map(this::displayUser)
                .orElse("Digital Library Support");
    }

    private String displayUser(AuthUser user) {
        if (user == null) {
            return "Digital Library Support";
        }
        if (user.getFullName() != null && !user.getFullName().isBlank()) {
            return user.getFullName().trim();
        }
        if (user.getUsername() != null && !user.getUsername().isBlank()) {
            return user.getUsername().trim();
        }
        return user.getEmail() == null || user.getEmail().isBlank() ? "Digital Library Support" : user.getEmail().trim();
    }

    private String componentStatus(Object component, String availabilityKey) {
        if (component instanceof Map<?, ?> map) {
            Object status = map.get("status");
            if (status != null) {
                return String.valueOf(status).toUpperCase(Locale.ROOT);
            }
            Object available = map.get(availabilityKey);
            if (available instanceof Boolean value) {
                return value ? "UP" : "DOWN";
            }
        }
        return "UNKNOWN";
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }

    private String csv(Object value) {
        if (value == null) {
            return "";
        }
        String text = String.valueOf(value).replace("\"", "\"\"");
        return "\"" + text + "\"";
    }
}
