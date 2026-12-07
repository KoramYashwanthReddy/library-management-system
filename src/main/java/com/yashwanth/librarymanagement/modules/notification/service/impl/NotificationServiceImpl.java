package com.yashwanth.librarymanagement.modules.notification.service.impl;

import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.exception.MemberNotFoundException;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import com.yashwanth.librarymanagement.modules.notification.dto.request.CreateNotificationRequest;
import com.yashwanth.librarymanagement.modules.notification.dto.request.ScheduleNotificationRequest;
import com.yashwanth.librarymanagement.modules.notification.dto.response.NotificationResponse;
import com.yashwanth.librarymanagement.modules.notification.dto.response.NotificationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.notification.dto.response.PagedNotificationResponse;
import com.yashwanth.librarymanagement.modules.notification.entity.Notification;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationChannel;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationPriority;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationStatus;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationTemplate;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationType;
import com.yashwanth.librarymanagement.modules.notification.exception.NotificationNotFoundException;
import com.yashwanth.librarymanagement.modules.notification.exception.TemplateNotFoundException;
import com.yashwanth.librarymanagement.modules.notification.mapper.NotificationMapper;
import com.yashwanth.librarymanagement.modules.notification.repository.NotificationRepository;
import com.yashwanth.librarymanagement.modules.notification.repository.NotificationTemplateRepository;
import com.yashwanth.librarymanagement.modules.notification.service.NotificationService;
import com.yashwanth.librarymanagement.modules.notification.specification.NotificationSpecifications;
import com.yashwanth.librarymanagement.modules.notification.template.TemplateRenderer;
import com.yashwanth.librarymanagement.modules.notification.util.NotificationNumberGenerator;
import com.yashwanth.librarymanagement.modules.notification.validator.NotificationValidator;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {
    private static final int MAX_RETRY_COUNT = 3;
    private final NotificationRepository notificationRepository;
    private final NotificationTemplateRepository templateRepository;
    private final MemberRepository memberRepository;
    private final NotificationMapper mapper;
    private final TemplateRenderer renderer;

    @Override
    @Transactional
    public NotificationResponse create(CreateNotificationRequest request, String actor) {
        Notification notification = buildNotification(request, actor);
        notification.setStatus(NotificationStatus.PENDING);
        notificationRepository.save(notification);
        log.info("Notification Created number={} actor={}", notification.getNotificationNumber(), actor);
        return mapper.toResponse(notification);
    }

    @Override
    @Transactional
    public NotificationResponse send(CreateNotificationRequest request, String actor) {
        Notification notification = buildNotification(request, actor);
        deliver(notification, actor);
        notificationRepository.save(notification);
        return mapper.toResponse(notification);
    }

    @Override
    @Transactional
    public NotificationResponse schedule(ScheduleNotificationRequest request, String actor) {
        NotificationValidator.validateScheduleTime(request.scheduledTime());
        Notification notification = buildNotification(new CreateNotificationRequest(request.memberId(), request.recipient(),
                request.notificationType(), request.channel(), request.templateCode(), request.variables(), request.subject(),
                request.message(), request.priority()), actor);
        notification.setStatus(NotificationStatus.SCHEDULED);
        notification.setScheduledTime(request.scheduledTime());
        notificationRepository.save(notification);
        log.info("Notification Created scheduled number={} scheduledTime={} actor={}", notification.getNotificationNumber(),
                request.scheduledTime(), actor);
        return mapper.toResponse(notification);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedNotificationResponse search(String query, UUID memberId, NotificationType type, NotificationStatus status,
            NotificationChannel channel, NotificationPriority priority, Instant from, Instant to, Pageable pageable) {
        var page = notificationRepository.findAll(NotificationSpecifications.search(query, memberId, type, status, channel,
                priority, from, to), pageable).map(mapper::toResponse);
        return new PagedNotificationResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationResponse get(UUID id) {
        return mapper.toResponse(find(id));
    }

    @Override
    @Transactional
    public NotificationResponse cancel(UUID id, String actor) {
        Notification notification = find(id);
        NotificationValidator.validateCancelable(notification.getStatus());
        notification.setStatus(NotificationStatus.CANCELLED);
        notification.setUpdatedBy(actor);
        notificationRepository.save(notification);
        log.info("Notification cancelled id={} actor={}", id, actor);
        return mapper.toResponse(notification);
    }

    @Override
    @Transactional
    public NotificationResponse markRead(UUID id, String actor) {
        Notification notification = find(id);
        notification.setStatus(NotificationStatus.READ);
        notification.setReadTime(Instant.now());
        notification.setUpdatedBy(actor);
        notificationRepository.save(notification);
        log.info("Notification Read id={} actor={}", id, actor);
        return mapper.toResponse(notification);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> getByMember(UUID memberId) {
        return notificationRepository.findByMemberId(memberId).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationStatisticsResponse statistics() {
        long total = notificationRepository.count();
        long delivered = notificationRepository.countByStatusIn(List.of(NotificationStatus.SENT, NotificationStatus.DELIVERED,
                NotificationStatus.READ));
        long read = notificationRepository.countByStatus(NotificationStatus.READ);
        return new NotificationStatisticsResponse(total, notificationRepository.countByStatus(NotificationStatus.SENT),
                notificationRepository.countByStatus(NotificationStatus.FAILED),
                notificationRepository.countByStatus(NotificationStatus.PENDING),
                notificationRepository.countByChannel(NotificationChannel.EMAIL),
                notificationRepository.countByChannel(NotificationChannel.SMS),
                notificationRepository.countByChannel(NotificationChannel.PUSH_NOTIFICATION),
                rate(read, total), rate(delivered, total));
    }

    @Override
    @Transactional
    public int dispatchScheduled() {
        List<Notification> due = notificationRepository.findByStatusAndScheduledTimeLessThanEqual(NotificationStatus.SCHEDULED,
                Instant.now());
        due.forEach(notification -> deliver(notification, "notification-scheduler"));
        notificationRepository.saveAll(due);
        return due.size();
    }

    @Override
    @Transactional
    public int retryFailed() {
        List<Notification> failed = notificationRepository.findByStatusAndRetryCountLessThan(NotificationStatus.FAILED,
                MAX_RETRY_COUNT);
        failed.forEach(notification -> {
            notification.setRetryCount(notification.getRetryCount() + 1);
            deliver(notification, "notification-retry");
            log.info("Retry Executed notification={} retryCount={}", notification.getNotificationNumber(),
                    notification.getRetryCount());
        });
        notificationRepository.saveAll(failed);
        return failed.size();
    }

    private Notification buildNotification(CreateNotificationRequest request, String actor) {
        NotificationTemplate template = request.templateCode() == null || request.templateCode().isBlank() ? null
                : templateRepository.findFirstByTemplateCodeIgnoreCaseAndActiveTrueAndDeletedFalseOrderByVersionDesc(request.templateCode())
                        .orElseThrow(TemplateNotFoundException::new);
        String subject = template == null ? request.subject() : renderer.render(template.getSubject(), request.variables());
        String message = template == null ? request.message() : renderer.render(template.getBody(), request.variables());
        Member member = request.memberId() == null ? null
                : memberRepository.findById(request.memberId()).filter(candidate -> !candidate.isDeleted())
                        .orElseThrow(MemberNotFoundException::new);
        return Notification.builder()
                .notificationNumber(nextNotificationNumber())
                .recipient(request.recipient().trim())
                .member(member)
                .notificationType(request.notificationType())
                .channel(request.channel())
                .subject(subject)
                .message(message)
                .template(template)
                .priority(request.priority() == null ? NotificationPriority.NORMAL : request.priority())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
    }

    private void deliver(Notification notification, String actor) {
        Instant now = Instant.now();
        notification.setStatus(NotificationStatus.SENT);
        notification.setSentTime(now);
        notification.setDeliveredTime(now);
        notification.setFailureReason(null);
        notification.setUpdatedBy(actor);
        log.info("Notification Sent number={} channel={} actor={}", notification.getNotificationNumber(),
                notification.getChannel(), actor);
        log.info("Notification Delivered number={} channel={}", notification.getNotificationNumber(), notification.getChannel());
    }

    private Notification find(UUID id) {
        return notificationRepository.findById(id).orElseThrow(NotificationNotFoundException::new);
    }

    private String nextNotificationNumber() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String number = NotificationNumberGenerator.notificationNumber();
            if (!notificationRepository.existsByNotificationNumberIgnoreCase(number)) {
                return number;
            }
        }
        throw new com.yashwanth.librarymanagement.modules.notification.exception.NotificationDeliveryException(
                "Unable to generate unique notification number");
    }

    private BigDecimal rate(long numerator, long denominator) {
        if (denominator == 0) {
            return BigDecimal.ZERO;
        }
        return BigDecimal.valueOf(numerator).multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(denominator), 2, RoundingMode.HALF_UP);
    }
}
