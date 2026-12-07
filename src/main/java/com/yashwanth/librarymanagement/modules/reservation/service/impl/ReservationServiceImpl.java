package com.yashwanth.librarymanagement.modules.reservation.service.impl;

import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.book.exception.BookNotFoundException;
import com.yashwanth.librarymanagement.modules.book.repository.BookRepository;
import com.yashwanth.librarymanagement.modules.inventory.entity.BookCopy;
import com.yashwanth.librarymanagement.modules.inventory.entity.InventoryStatus;
import com.yashwanth.librarymanagement.modules.inventory.repository.BookCopyRepository;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.exception.MemberNotFoundException;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import com.yashwanth.librarymanagement.modules.reservation.dto.request.CreateReservationRequest;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.PagedReservationResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationDetailsResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationResponse;
import com.yashwanth.librarymanagement.modules.reservation.dto.response.ReservationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.reservation.entity.Reservation;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationPriority;
import com.yashwanth.librarymanagement.modules.reservation.entity.ReservationStatus;
import com.yashwanth.librarymanagement.modules.reservation.exception.ReservationNotFoundException;
import com.yashwanth.librarymanagement.modules.reservation.mapper.ReservationMapper;
import com.yashwanth.librarymanagement.modules.reservation.repository.ReservationRepository;
import com.yashwanth.librarymanagement.modules.reservation.service.ReservationService;
import com.yashwanth.librarymanagement.modules.reservation.specification.ReservationSpecifications;
import com.yashwanth.librarymanagement.modules.reservation.util.ReservationNumberGenerator;
import com.yashwanth.librarymanagement.modules.reservation.validator.ReservationValidator;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReservationServiceImpl implements ReservationService {
    private static final int RESERVATION_EXPIRY_DAYS = 3;
    private static final Set<ReservationStatus> QUEUE_STATUSES = Set.of(ReservationStatus.PENDING, ReservationStatus.WAITLISTED);

    private final ReservationRepository reservationRepository;
    private final MemberRepository memberRepository;
    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final ReservationMapper mapper;
    private final ReservationValidator validator;

    @Override
    @Transactional
    public ReservationResponse create(CreateReservationRequest request, String actor) {
        Member member = memberRepository.findById(request.memberId()).filter(candidate -> !candidate.isDeleted())
                .orElseThrow(MemberNotFoundException::new);
        Book book = bookRepository.findById(request.bookId()).filter(candidate -> !candidate.isDeleted())
                .orElseThrow(BookNotFoundException::new);
        validator.validateCreate(member, book.getId());
        BookCopy availableCopy = bookCopyRepository
                .findFirstByBookIdAndStatusAndDeletedFalseOrderByCreatedAtAsc(book.getId(), InventoryStatus.AVAILABLE)
                .orElse(null);
        Reservation reservation = Reservation.builder()
                .reservationNumber(nextReservationNumber())
                .member(member)
                .book(book)
                .allocatedBookCopy(availableCopy)
                .queuePosition(nextQueuePosition(book.getId()))
                .reservationDate(LocalDate.now())
                .reservationExpiryDate(LocalDate.now().plusDays(RESERVATION_EXPIRY_DAYS))
                .allocationDate(availableCopy == null ? null : LocalDate.now())
                .status(availableCopy == null ? ReservationStatus.WAITLISTED : ReservationStatus.ALLOCATED)
                .priority(request.priority() == null ? ReservationPriority.NORMAL : request.priority())
                .remarks(normalize(request.remarks()))
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        if (availableCopy != null) {
            availableCopy.setStatus(InventoryStatus.RESERVED);
            availableCopy.setUpdatedBy(actor);
            bookCopyRepository.save(availableCopy);
            log.info("Reservation Allocated reservation={} copy={} actor={}", reservation.getReservationNumber(),
                    availableCopy.getId(), actor);
        }
        reservationRepository.save(reservation);
        log.info("Reservation Created id={} number={} actor={}", reservation.getId(), reservation.getReservationNumber(),
                actor);
        return mapper.toResponse(reservation);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedReservationResponse search(String query, UUID memberId, UUID bookId, ReservationStatus status,
            Integer queuePosition, LocalDate reservationDate, Boolean includeDeleted, Pageable pageable) {
        var page = reservationRepository.findAll(ReservationSpecifications.search(query, memberId, bookId, status,
                queuePosition, reservationDate, includeDeleted), pageable).map(mapper::toResponse);
        return new PagedReservationResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public ReservationDetailsResponse get(UUID id) {
        return mapper.toDetails(findActive(id));
    }

    @Override
    @Transactional
    public ReservationResponse cancel(UUID id, String actor) {
        Reservation reservation = findActive(id);
        validator.validateCancel(reservation.getStatus());
        releaseCopy(reservation, actor);
        reservation.setStatus(ReservationStatus.CANCELLED);
        reservation.setCancellationDate(LocalDate.now());
        reservation.setUpdatedBy(actor);
        reservationRepository.save(reservation);
        promoteNext(reservation.getBook().getId(), actor);
        log.info("Reservation Cancelled id={} actor={}", id, actor);
        return mapper.toResponse(reservation);
    }

    @Override
    @Transactional
    public ReservationResponse collect(UUID id, String actor) {
        Reservation reservation = findActive(id);
        validator.validateCollect(reservation.getStatus());
        reservation.setStatus(ReservationStatus.COLLECTED);
        reservation.setCollectedDate(LocalDate.now());
        reservation.setUpdatedBy(actor);
        reservationRepository.save(reservation);
        log.info("Reservation Collected id={} actor={}", id, actor);
        return mapper.toResponse(reservation);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservationResponse> getByMember(UUID memberId) {
        return reservationRepository.findByMemberIdAndDeletedFalse(memberId).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservationResponse> getByBook(UUID bookId) {
        return reservationRepository.findByBookIdAndDeletedFalse(bookId).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ReservationStatisticsResponse statistics() {
        return new ReservationStatisticsResponse(
                reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.PENDING)
                        + reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.WAITLISTED)
                        + reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.ALLOCATED),
                reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.PENDING),
                reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.EXPIRED),
                reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.CANCELLED),
                reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.ALLOCATED),
                reservationRepository.countByStatusAndDeletedFalse(ReservationStatus.WAITLISTED));
    }

    @Override
    @Transactional
    public int expireReservations(String actor) {
        List<Reservation> expired = reservationRepository.findByStatusInAndReservationExpiryDateBeforeAndDeletedFalse(
                Set.of(ReservationStatus.PENDING, ReservationStatus.WAITLISTED, ReservationStatus.ALLOCATED), LocalDate.now());
        expired.forEach(reservation -> {
            releaseCopy(reservation, actor);
            reservation.setStatus(ReservationStatus.EXPIRED);
            reservation.setUpdatedBy(actor);
            log.info("Reservation Expired id={} actor={}", reservation.getId(), actor);
        });
        reservationRepository.saveAll(expired);
        expired.stream().map(reservation -> reservation.getBook().getId()).distinct().forEach(bookId -> promoteNext(bookId, actor));
        return expired.size();
    }

    @Override
    @Transactional
    public int promoteQueues(String actor) {
        return reservationRepository.findAll().stream()
                .filter(reservation -> !reservation.isDeleted())
                .map(reservation -> reservation.getBook().getId())
                .distinct()
                .mapToInt(bookId -> promoteNext(bookId, actor) ? 1 : 0)
                .sum();
    }

    private boolean promoteNext(UUID bookId, String actor) {
        BookCopy copy = bookCopyRepository.findFirstByBookIdAndStatusAndDeletedFalseOrderByCreatedAtAsc(bookId,
                InventoryStatus.AVAILABLE).orElse(null);
        if (copy == null) {
            return false;
        }
        List<Reservation> queue = reservationRepository
                .findByBookIdAndStatusInAndDeletedFalseOrderByPriorityDescQueuePositionAscCreatedAtAsc(bookId, QUEUE_STATUSES);
        if (queue.isEmpty()) {
            return false;
        }
        Reservation next = queue.get(0);
        next.setAllocatedBookCopy(copy);
        next.setStatus(ReservationStatus.ALLOCATED);
        next.setAllocationDate(LocalDate.now());
        next.setReservationExpiryDate(LocalDate.now().plusDays(RESERVATION_EXPIRY_DAYS));
        next.setUpdatedBy(actor);
        copy.setStatus(InventoryStatus.RESERVED);
        copy.setUpdatedBy(actor);
        reservationRepository.save(next);
        bookCopyRepository.save(copy);
        log.info("Queue Promoted reservation={} copy={} actor={}", next.getReservationNumber(), copy.getId(), actor);
        return true;
    }

    private void releaseCopy(Reservation reservation, String actor) {
        if (reservation.getAllocatedBookCopy() != null) {
            BookCopy copy = reservation.getAllocatedBookCopy();
            copy.setStatus(InventoryStatus.AVAILABLE);
            copy.setUpdatedBy(actor);
            bookCopyRepository.save(copy);
            reservation.setAllocatedBookCopy(null);
        }
    }

    private Reservation findActive(UUID id) {
        return reservationRepository.findById(id).filter(reservation -> !reservation.isDeleted())
                .orElseThrow(ReservationNotFoundException::new);
    }

    private int nextQueuePosition(UUID bookId) {
        return (int) reservationRepository.countByBookIdAndStatusInAndDeletedFalse(bookId, QUEUE_STATUSES) + 1;
    }

    private String nextReservationNumber() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String number = ReservationNumberGenerator.reservationNumber();
            if (!reservationRepository.existsByReservationNumberIgnoreCase(number)) {
                return number;
            }
        }
        throw new com.yashwanth.librarymanagement.modules.reservation.exception.QueueOperationException(
                "Unable to generate unique reservation number");
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
