package com.yashwanth.librarymanagement.modules.asset.dto.request;

import com.yashwanth.librarymanagement.modules.asset.entity.AssetCategory;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetVisibility;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record UpdateAssetRequest(
        @NotNull AssetCategory assetCategory,
        @NotNull AssetVisibility visibility,
        UUID bookId,
        UUID memberId,
        UUID authorId,
        @Size(max = 1_500) String remarks) {
}
