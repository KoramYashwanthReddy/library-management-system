package com.yashwanth.librarymanagement.modules.notification.mapper;

import com.yashwanth.librarymanagement.modules.member.mapper.MemberMapper;
import com.yashwanth.librarymanagement.modules.notification.dto.response.NotificationResponse;
import com.yashwanth.librarymanagement.modules.notification.dto.response.NotificationTemplateResponse;
import com.yashwanth.librarymanagement.modules.notification.entity.Notification;
import com.yashwanth.librarymanagement.modules.notification.entity.NotificationTemplate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class NotificationMapper {
    private final MemberMapper memberMapper;

    public NotificationResponse toResponse(Notification notification) {
        return new NotificationResponse(notification.getId(), notification.getNotificationNumber(),
                notification.getRecipient(), notification.getMember() == null ? null : memberMapper.toSummary(notification.getMember()),
                notification.getNotificationType(), notification.getChannel(), notification.getSubject(),
                notification.getMessage(), toTemplateResponse(notification.getTemplate()), notification.getPriority(),
                notification.getStatus(), notification.getScheduledTime(), notification.getSentTime(),
                notification.getDeliveredTime(), notification.getReadTime(), notification.getFailureReason(),
                notification.getRetryCount(), notification.getCreatedAt(), notification.getUpdatedAt());
    }

    public NotificationTemplateResponse toTemplateResponse(NotificationTemplate template) {
        if (template == null) {
            return null;
        }
        return new NotificationTemplateResponse(template.getId(), template.getTemplateCode(), template.getTemplateName(),
                template.getSubject(), template.getBody(), template.getVariables(), template.getLanguage(),
                template.isActive(), template.getVersion(), template.isDeleted(), template.getCreatedAt(), template.getUpdatedAt());
    }
}
