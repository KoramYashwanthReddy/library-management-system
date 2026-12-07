package com.yashwanth.librarymanagement.config;

import java.util.Properties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.util.StringUtils;

@Configuration
public class EmailConfiguration {

    @Bean
    public JavaMailSender javaMailSender(MailProperties mailProperties) {
        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
        mailSender.setHost(mailProperties.host());
        mailSender.setPort(mailProperties.port());
        mailSender.setProtocol(mailProperties.protocol());

        if (StringUtils.hasText(mailProperties.username())) {
            mailSender.setUsername(mailProperties.username());
        }
        if (StringUtils.hasText(mailProperties.password())) {
            mailSender.setPassword(mailProperties.password());
        }

        Properties javaMailProperties = mailSender.getJavaMailProperties();
        javaMailProperties.put("mail.transport.protocol", mailProperties.protocol());
        javaMailProperties.put("mail.smtp.auth", Boolean.toString(mailProperties.authentication()));
        javaMailProperties.put("mail.smtp.starttls.enable", Boolean.toString(mailProperties.tls()));
        javaMailProperties.put("mail.smtp.starttls.required", Boolean.toString(mailProperties.tls()));
        javaMailProperties.put("mail.smtp.ssl.enable", Boolean.toString(mailProperties.ssl()));
        javaMailProperties.put("mail.smtp.ssl.trust", mailProperties.host());
        javaMailProperties.put("mail.smtp.ssl.protocols", "TLSv1.2 TLSv1.3");
        javaMailProperties.put("mail.smtp.connectiontimeout", Long.toString(mailProperties.connectionTimeout().toMillis()));
        javaMailProperties.put("mail.smtp.timeout", Long.toString(mailProperties.readTimeout().toMillis()));
        javaMailProperties.put("mail.smtp.writetimeout", Long.toString(mailProperties.writeTimeout().toMillis()));
        if (StringUtils.hasText(mailProperties.defaultSender())) {
            javaMailProperties.put("mail.smtp.from", mailProperties.defaultSender());
        }
        javaMailProperties.put("mail.debug", "false");

        return mailSender;
    }
}
