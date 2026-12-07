package com.yashwanth.librarymanagement.modules.digitallibrary.dto.request;

import com.yashwanth.librarymanagement.common.enums.Language;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.AssetType;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.Visibility;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateDigitalAssetRequest(@NotBlank String title, String subtitle, String description, UUID bookId,
        UUID authorId, UUID publisherId, String isbn, @NotNull AssetType assetType, @NotBlank String fileFormat,
        Language language, Integer pageCount, Long duration, String thumbnailUrl, String previewUrl,
        @NotNull Visibility visibility) {
}
