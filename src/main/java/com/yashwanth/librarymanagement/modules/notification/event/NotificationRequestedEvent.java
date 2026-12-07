package com.yashwanth.librarymanagement.modules.notification.event;

import com.yashwanth.librarymanagement.modules.notification.dto.request.CreateNotificationRequest;

public record NotificationRequestedEvent(CreateNotificationRequest request, String actor) {}
