package com.yashwanth.librarymanagement.modules.backup.dto.response;

import java.time.Instant;
import java.util.UUID;

public record BackupVerificationResponse(UUID id, boolean verified, Instant verificationTime, boolean checksumMatched,
        boolean integrityPassed, String verifiedBy) {
}
