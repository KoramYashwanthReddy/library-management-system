package com.yashwanth.librarymanagement.modules.asset.service;

import com.yashwanth.librarymanagement.modules.asset.dto.request.UpdateAssetRequest;
import com.yashwanth.librarymanagement.modules.asset.dto.request.UploadAssetRequest;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetDetailsResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetDownloadResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetStatisticsResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.PagedAssetResponse;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetCategory;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetVisibility;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface DigitalAssetService {
    AssetDetailsResponse upload(MultipartFile file, UploadAssetRequest request, String actor);

    List<AssetDetailsResponse> uploadMultiple(List<MultipartFile> files, UploadAssetRequest request, String actor);

    PagedAssetResponse search(String query, AssetCategory category, UUID bookId, UUID memberId, UUID authorId,
            String uploadedBy, String fileType, AssetVisibility visibility, Instant from, Instant to, Boolean includeDeleted,
            Pageable pageable);

    AssetDetailsResponse get(UUID id);

    AssetDownloadResponse download(UUID id, String actor);

    AssetDownloadResponse preview(UUID id, String actor);

    AssetDetailsResponse update(UUID id, MultipartFile replacement, UpdateAssetRequest request, String actor);

    void delete(UUID id, String actor);

    AssetDetailsResponse restore(UUID id, String actor);

    AssetStatisticsResponse statistics();
}
