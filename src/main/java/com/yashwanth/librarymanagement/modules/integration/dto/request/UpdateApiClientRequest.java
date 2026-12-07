package com.yashwanth.librarymanagement.modules.integration.dto.request;

import com.yashwanth.librarymanagement.modules.integration.entity.ApiClientStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateApiClientRequest(@NotBlank String clientName, @NotBlank String organization,
        @NotBlank @Email String email, @NotBlank String contactPerson, @NotNull ApiClientStatus status, String description) {
}
