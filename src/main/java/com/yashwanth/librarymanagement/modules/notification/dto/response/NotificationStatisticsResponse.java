package com.yashwanth.librarymanagement.modules.notification.dto.response;

import java.math.BigDecimal;

public record NotificationStatisticsResponse(
        long totalNotifications,
        long sentNotifications,
        long failedNotifications,
        long pendingNotifications,
        long emailCount,
        long smsCount,
        long pushCount,
        BigDecimal readRate,
        BigDecimal deliveryRate) {}
