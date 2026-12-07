package com.yashwanth.librarymanagement.modules.notification.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import com.yashwanth.librarymanagement.modules.notification.dto.request.CreateNotificationRequest;
import com.yashwanth.librarymanagement.modules.notification.dto.request.ScheduleNotificationRequest;
import com.yashwanth.librarymanagement.modules.notification.dto.response.NotificationResponse;
import com.yashwanth.librarymanagement.modules.notification.dto.response.NotificationStatisticsResponse;
import com.yashwanth.librarymanagement.modules.notification.dto.response.PagedNotificationResponse;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationChannel;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationPriority;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationStatus;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationType;
import com.yashwanth.librarymanagement.modules.notification.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/notifications")
@Tag(name = "Notifications", description = "Notification and communication management")
@SecurityRequirement(name = "bearer-jwt")
public class NotificationController {
    private final NotificationService notificationService;
    private final ResponseBuilder responseBuilder;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Create notification")
    public ApiResponse<NotificationResponse> create(@Valid @RequestBody CreateNotificationRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.create(request, actor.getUsername()), "Notification created",
                servletRequest.getRequestURI());
    }

    @PostMapping("/send")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Send notification immediately")
    public ApiResponse<NotificationResponse> send(@Valid @RequestBody CreateNotificationRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.send(request, actor.getUsername()), "Notification sent",
                servletRequest.getRequestURI());
    }

    @PostMapping("/schedule")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Schedule notification")
    public ApiResponse<NotificationResponse> schedule(@Valid @RequestBody ScheduleNotificationRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.schedule(request, actor.getUsername()), "Notification scheduled",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Search notifications")
    public ApiResponse<PagedNotificationResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) UUID memberId,
            @RequestParam(required = false) NotificationType type,
            @RequestParam(required = false) NotificationStatus status,
            @RequestParam(required = false) NotificationChannel channel,
            @RequestParam(required = false) NotificationPriority priority,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.search(query, memberId, type, status, channel, priority, from,
                to, PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "View notification")
    public ApiResponse<NotificationResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.get(id), servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER')")
    @Operation(summary = "Cancel notification")
    public ApiResponse<NotificationResponse> cancel(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.cancel(id, actor.getUsername()), "Notification cancelled",
                servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/read")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER','FACULTY')")
    @Operation(summary = "Mark notification as read")
    public ApiResponse<NotificationResponse> markRead(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.markRead(id, actor.getUsername()), "Notification read",
                servletRequest.getRequestURI());
    }

    @GetMapping("/member/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','LIBRARIAN','INVENTORY_MANAGER','MEMBER','FACULTY')")
    @Operation(summary = "View member notifications")
    public ApiResponse<List<NotificationResponse>> getByMember(@PathVariable UUID memberId,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.getByMember(memberId), servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARY_ADMIN','INVENTORY_MANAGER')")
    @Operation(summary = "View notification statistics")
    public ApiResponse<NotificationStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(notificationService.statistics(), servletRequest.getRequestURI());
    }
}
