package com.yashwanth.librarymanagement.modules.integration.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateApiClientRequest(@NotBlank String clientName, @NotBlank String organization,
        @NotBlank @Email String email, @NotBlank String contactPerson, String description) {
}
