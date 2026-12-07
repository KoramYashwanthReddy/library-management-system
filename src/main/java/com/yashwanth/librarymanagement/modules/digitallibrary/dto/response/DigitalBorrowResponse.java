package com.yashwanth.librarymanagement.modules.digitallibrary.dto.response;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.BorrowStatus;
import java.time.Instant;
import java.util.UUID;

public record DigitalBorrowResponse(UUID id, UUID memberId, UUID digitalAssetId, Instant borrowDate, Instant expiryDate,
        BorrowStatus status, int downloadCount, Instant lastAccessed) {
}
