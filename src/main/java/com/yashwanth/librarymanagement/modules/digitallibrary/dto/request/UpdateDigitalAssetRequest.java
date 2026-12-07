package com.yashwanth.librarymanagement.modules.digitallibrary.dto.request;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalAssetStatus;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.Visibility;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateDigitalAssetRequest(@NotBlank String title, String subtitle, String description, String thumbnailUrl,
        String previewUrl, @NotNull Visibility visibility, @NotNull DigitalAssetStatus status) {
}
