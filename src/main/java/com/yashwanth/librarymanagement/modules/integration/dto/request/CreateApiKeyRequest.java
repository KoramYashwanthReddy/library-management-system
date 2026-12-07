package com.yashwanth.librarymanagement.modules.integration.dto.request;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.UUID;

public record CreateApiKeyRequest(@NotNull UUID apiClientId, @NotBlank String keyName, @NotNull @Future Instant expiresAt) {
}
