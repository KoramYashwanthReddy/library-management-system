package com.yashwanth.librarymanagement.modules.digitallibrary.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record ReadingProgressRequest(@NotNull UUID memberId, @NotNull UUID digitalAssetId, @Min(1) int currentPage,
        @Min(0) @Max(100) double percentageCompleted, @Min(0) long readingTime) {
}
