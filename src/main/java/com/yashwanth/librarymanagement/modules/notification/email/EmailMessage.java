package com.yashwanth.librarymanagement.modules.notification.email;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;

public record EmailMessage(
        @Email @NotBlank String to,
        @NotBlank String subject,
        @NotBlank String template,
        Map<String, Object> variables) {}
