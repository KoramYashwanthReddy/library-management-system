package com.yashwanth.librarymanagement.modules.digitallibrary.service;

import com.yashwanth.librarymanagement.modules.digitallibrary.dto.request.CreateAnnotationRequest;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.request.CreateBookmarkRequest;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.request.CreateDigitalAssetRequest;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.request.ReadingProgressRequest;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.request.UpdateDigitalAssetRequest;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalAccessResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalAssetResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalBorrowResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalLibrarySummaryResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalLibraryReportResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalLicenseResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.AssetType;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalCollection;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.Visibility;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface DigitalLibraryService {
    DigitalAssetResponse create(CreateDigitalAssetRequest request, String actor);
    DigitalAssetResponse createAndUpload(CreateDigitalAssetRequest request, MultipartFile file, String changeLog, String actor);
    List<DigitalAssetResponse> bulkUpload(List<MultipartFile> files, AssetType assetType, Visibility visibility,
            String description, String actor);
    Page<DigitalAssetResponse> search(String query, AssetType assetType, Pageable pageable);
    DigitalAssetResponse get(UUID id);
    DigitalAssetResponse update(UUID id, UpdateDigitalAssetRequest request);
    void archive(UUID id);
    DigitalAssetResponse upload(UUID id, MultipartFile file, String changeLog, String actor);
    DigitalBorrowResponse borrow(UUID id, UUID memberId);
    DigitalBorrowResponse returnBorrow(UUID id, UUID memberId);
    DigitalAccessResponse download(UUID id, UUID memberId, String device, String ipAddress);
    DigitalAccessResponse content(UUID id);
    DigitalAccessResponse preview(UUID id, UUID memberId);
    DigitalAccessResponse stream(UUID id, UUID memberId, String device);
    void bookmark(CreateBookmarkRequest request);
    void annotation(CreateAnnotationRequest request);
    void progress(ReadingProgressRequest request);
    List<DigitalCollection> collections();
    DigitalLibrarySummaryResponse summary();
    DigitalLibraryReportResponse report();
    byte[] exportReport();
    List<DigitalLicenseResponse> licenses();
}
