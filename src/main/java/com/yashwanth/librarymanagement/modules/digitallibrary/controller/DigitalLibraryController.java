package com.yashwanth.librarymanagement.modules.digitallibrary.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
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
import com.yashwanth.librarymanagement.modules.digitallibrary.service.DigitalLibraryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1)
@Tag(name = "Digital Library", description = "Digital library and eBook management")
@SecurityRequirement(name = "bearer-jwt")
public class DigitalLibraryController {
    private static final String MANAGE = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','DIGITAL_LIBRARIAN')";
    private static final String MEMBER = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','DIGITAL_LIBRARIAN','MEMBER','FACULTY')";

    private final DigitalLibraryService service;
    private final ResponseBuilder responseBuilder;

    @PostMapping("/digital-assets")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Create digital asset metadata")
    public ApiResponse<DigitalAssetResponse> create(@Valid @RequestBody CreateDigitalAssetRequest request,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(service.create(request, actor.getUsername()), "Digital asset created", servletRequest.getRequestURI());
    }

    @GetMapping("/digital-assets")
    @PreAuthorize(MEMBER)
    @Operation(summary = "Search digital assets")
    public ApiResponse<Page<DigitalAssetResponse>> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) AssetType assetType, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest servletRequest) {
        return responseBuilder.success(service.search(query, assetType, PageRequest.of(page, size, Sort.Direction.DESC, "createdAt")),
                servletRequest.getRequestURI());
    }

    @GetMapping("/digital-assets/{id}")
    @PreAuthorize(MEMBER)
    public ApiResponse<DigitalAssetResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(service.get(id), servletRequest.getRequestURI());
    }

    @PutMapping("/digital-assets/{id}")
    @PreAuthorize(MANAGE)
    public ApiResponse<DigitalAssetResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateDigitalAssetRequest request,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(service.update(id, request), "Digital asset updated", servletRequest.getRequestURI());
    }

    @DeleteMapping("/digital-assets/{id}")
    @PreAuthorize(MANAGE)
    public ApiResponse<Void> archive(@PathVariable UUID id, HttpServletRequest servletRequest) {
        service.archive(id);
        return responseBuilder.success(null, "Digital asset archived", servletRequest.getRequestURI());
    }

    @PostMapping(value = "/digital-assets/{id}/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(MANAGE)
    public ApiResponse<DigitalAssetResponse> upload(@PathVariable UUID id, @RequestParam MultipartFile file,
            @RequestParam(required = false) String changeLog, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(service.upload(id, file, changeLog, actor.getUsername()), "Digital asset uploaded",
                servletRequest.getRequestURI());
    }

    @PostMapping(value = "/digital-assets/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(MANAGE)
    @Operation(summary = "Create digital asset metadata and upload file content")
    public ApiResponse<DigitalAssetResponse> createAndUpload(@Valid @RequestPart("metadata") CreateDigitalAssetRequest request,
            @RequestPart("file") MultipartFile file, @RequestParam(required = false) String changeLog,
            @AuthenticationPrincipal CustomUserDetails actor, HttpServletRequest servletRequest) {
        return responseBuilder.success(service.createAndUpload(request, file, changeLog, actor.getUsername()),
                "Digital asset created and uploaded", servletRequest.getRequestURI());
    }

    @PostMapping(value = "/digital-assets/bulk-upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(MANAGE)
    @Operation(summary = "Bulk upload digital resources")
    public ApiResponse<List<DigitalAssetResponse>> bulkUpload(@RequestPart("files") List<MultipartFile> files,
            @RequestParam AssetType assetType, @RequestParam(defaultValue = "PUBLIC") Visibility visibility,
            @RequestParam(required = false) String description, @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(service.bulkUpload(files, assetType, visibility, description, actor.getUsername()),
                "Digital resources uploaded", servletRequest.getRequestURI());
    }

    @PostMapping("/digital-assets/{id}/borrow")
    @PreAuthorize(MEMBER)
    public ApiResponse<DigitalBorrowResponse> borrow(@PathVariable UUID id, @RequestParam UUID memberId,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(service.borrow(id, memberId), "Digital resource borrowed", servletRequest.getRequestURI());
    }

    @PostMapping("/digital-assets/{id}/return")
    @PreAuthorize(MEMBER)
    public ApiResponse<DigitalBorrowResponse> returnBorrow(@PathVariable UUID id, @RequestParam UUID memberId,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(service.returnBorrow(id, memberId), "Digital resource returned", servletRequest.getRequestURI());
    }

    @PostMapping("/digital-assets/{id}/download")
    @PreAuthorize(MEMBER)
    public ApiResponse<DigitalAccessResponse> download(@PathVariable UUID id, @RequestParam UUID memberId,
            @RequestParam(required = false) String device, HttpServletRequest servletRequest) {
        return responseBuilder.success(service.download(id, memberId, device, servletRequest.getRemoteAddr()), servletRequest.getRequestURI());
    }

    @GetMapping("/digital-assets/{id}/content")
    @PreAuthorize(MANAGE)
    @Operation(summary = "Read uploaded digital asset content inline")
    public ResponseEntity<byte[]> content(@PathVariable UUID id) {
        DigitalAccessResponse content = service.content(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(content.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename(content.fileName()).build().toString())
                .body(content.content());
    }

    @GetMapping("/digital-assets/{id}/preview")
    @PreAuthorize(MEMBER)
    public ApiResponse<DigitalAccessResponse> preview(@PathVariable UUID id, @RequestParam UUID memberId,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(service.preview(id, memberId), servletRequest.getRequestURI());
    }

    @GetMapping("/digital-assets/{id}/stream")
    @PreAuthorize(MEMBER)
    public ApiResponse<DigitalAccessResponse> stream(@PathVariable UUID id, @RequestParam UUID memberId,
            @RequestParam(required = false) String device, HttpServletRequest servletRequest) {
        return responseBuilder.success(service.stream(id, memberId, device), servletRequest.getRequestURI());
    }

    @PostMapping("/bookmarks")
    @PreAuthorize(MEMBER)
    public ApiResponse<Void> bookmark(@Valid @RequestBody CreateBookmarkRequest request, HttpServletRequest servletRequest) {
        service.bookmark(request);
        return responseBuilder.success(null, "Bookmark created", servletRequest.getRequestURI());
    }

    @PostMapping("/annotations")
    @PreAuthorize(MEMBER)
    public ApiResponse<Void> annotation(@Valid @RequestBody CreateAnnotationRequest request, HttpServletRequest servletRequest) {
        service.annotation(request);
        return responseBuilder.success(null, "Annotation added", servletRequest.getRequestURI());
    }

    @PutMapping("/reading-progress")
    @PreAuthorize(MEMBER)
    public ApiResponse<Void> progress(@Valid @RequestBody ReadingProgressRequest request, HttpServletRequest servletRequest) {
        service.progress(request);
        return responseBuilder.success(null, "Reading progress saved", servletRequest.getRequestURI());
    }

    @GetMapping("/collections")
    @PreAuthorize(MEMBER)
    public ApiResponse<List<DigitalCollection>> collections(HttpServletRequest servletRequest) {
        return responseBuilder.success(service.collections(), servletRequest.getRequestURI());
    }

    @GetMapping("/digital-library/summary")
    @PreAuthorize(MEMBER)
    public ApiResponse<DigitalLibrarySummaryResponse> summary(HttpServletRequest servletRequest) {
        return responseBuilder.success(service.summary(), servletRequest.getRequestURI());
    }

    @GetMapping("/digital-library/reports")
    @PreAuthorize(MANAGE)
    public ApiResponse<DigitalLibraryReportResponse> report(HttpServletRequest servletRequest) {
        return responseBuilder.success(service.report(), servletRequest.getRequestURI());
    }

    @GetMapping("/digital-library/reports/export")
    @PreAuthorize(MANAGE)
    public ResponseEntity<byte[]> exportReport() {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"digital-library-report.csv\"")
                .body(service.exportReport());
    }

    @GetMapping("/digital-library/licenses")
    @PreAuthorize(MANAGE)
    public ApiResponse<List<DigitalLicenseResponse>> licenses(HttpServletRequest servletRequest) {
        return responseBuilder.success(service.licenses(), servletRequest.getRequestURI());
    }
}
