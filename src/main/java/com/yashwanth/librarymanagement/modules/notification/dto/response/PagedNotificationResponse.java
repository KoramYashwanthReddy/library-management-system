package com.yashwanth.librarymanagement.modules.notification.dto.response;

import java.util.List;

public record PagedNotificationResponse(
        List<NotificationResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {}
