package com.yashwanth.librarymanagement.modules.auth.dto.response;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import java.util.UUID;

public record RegistrationResponse(UUID userId, String username, String email, UserStatus status, String message) {}
