package com.yashwanth.librarymanagement.modules.notification.email.impl;

import com.yashwanth.librarymanagement.config.MailProperties;
import com.yashwanth.librarymanagement.modules.notification.email.EmailMessage;
import com.yashwanth.librarymanagement.modules.notification.email.EmailTemplateService;
import com.yashwanth.librarymanagement.modules.notification.email.MailSenderService;
import com.yashwanth.librarymanagement.modules.notification.email.RenderedEmail;
import com.yashwanth.librarymanagement.modules.notification.exception.NotificationDeliveryException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Slf4j
@Service
@RequiredArgsConstructor
public class SmtpMailSenderService implements MailSenderService {
    private final JavaMailSender javaMailSender;
    private final EmailTemplateService templateService;
    private final MailProperties mailProperties;

    @Override
    public void send(EmailMessage message) {
        try {
            RenderedEmail rendered = templateService.render(message.subject(), message.template(), message.variables());
            MimeMessage mimeMessage = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "UTF-8");
            helper.setTo(message.to());
            helper.setSubject(rendered.subject());
            helper.setText(rendered.html(), true);
            helper.setFrom(mailProperties.defaultSender(), mailProperties.defaultSenderName());
            if (StringUtils.hasText(mailProperties.defaultSender())) {
                helper.setReplyTo(mailProperties.defaultSender());
            }
            javaMailSender.send(mimeMessage);
            log.info("Email sent template={} recipient={}", message.template(), message.to());
        } catch (Exception ex) {
            log.error("SMTP send failed host={} port={} username={} sender={} template={} recipient={} reason={}",
                    mailProperties.host(), mailProperties.port(), mask(mailProperties.username()),
                    mailProperties.defaultSender(), message.template(), message.to(), ex.getMessage(), ex);
            throw new NotificationDeliveryException("Unable to send email: " + ex.getMessage());
        }
    }

    private String mask(String value) {
        if (!StringUtils.hasText(value)) {
            return "<empty>";
        }
        int at = value.indexOf('@');
        if (at <= 2) {
            return "***" + (at >= 0 ? value.substring(at) : "");
        }
        return value.substring(0, 2) + "***" + value.substring(at);
    }
}
