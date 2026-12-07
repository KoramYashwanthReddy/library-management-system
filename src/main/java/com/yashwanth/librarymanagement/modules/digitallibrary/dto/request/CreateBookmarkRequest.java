package com.yashwanth.librarymanagement.modules.digitallibrary.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateBookmarkRequest(@NotNull UUID memberId, @NotNull UUID digitalAssetId, @Min(1) int pageNumber,
        String chapter, String note) {
}
