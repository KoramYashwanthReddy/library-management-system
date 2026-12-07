package com.yashwanth.librarymanagement.modules.digitallibrary.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateAnnotationRequest(@NotNull UUID memberId, @NotNull UUID digitalAssetId, @Min(1) int pageNumber,
        @NotBlank String highlightText, String annotation, String color) {
}
