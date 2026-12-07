package com.yashwanth.librarymanagement.modules.asset.controller;

import com.yashwanth.librarymanagement.common.constants.ApiConstants;
import com.yashwanth.librarymanagement.common.response.ApiResponse;
import com.yashwanth.librarymanagement.common.response.ResponseBuilder;
import com.yashwanth.librarymanagement.modules.asset.dto.request.UpdateAssetRequest;
import com.yashwanth.librarymanagement.modules.asset.dto.request.UploadAssetRequest;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetDetailsResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetDownloadResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetStatisticsResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.PagedAssetResponse;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetCategory;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetVisibility;
import com.yashwanth.librarymanagement.modules.asset.service.DigitalAssetService;
import com.yashwanth.librarymanagement.modules.auth.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@Tag(name = "Digital Assets", description = "Digital asset and file management")
@SecurityRequirement(name = "bearer-jwt")
@RequestMapping(ApiConstants.API_BASE_PATH + ApiConstants.API_VERSION_V1 + "/assets")
public class DigitalAssetController {
    private static final String MANAGE_ROLES = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')";
    private static final String READ_ROLES = "hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN','MEMBER')";

    private final DigitalAssetService assetService;
    private final ResponseBuilder responseBuilder;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(MANAGE_ROLES)
    @Operation(summary = "Upload asset")
    public ApiResponse<AssetDetailsResponse> upload(@RequestParam MultipartFile file,
            @Valid @ModelAttribute UploadAssetRequest request,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.upload(file, request, actor.getUsername()), "Asset uploaded",
                servletRequest.getRequestURI());
    }

    @PostMapping(value = "/upload/multiple", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(MANAGE_ROLES)
    @Operation(summary = "Upload multiple assets")
    public ApiResponse<List<AssetDetailsResponse>> uploadMultiple(@RequestParam List<MultipartFile> files,
            @Valid @ModelAttribute UploadAssetRequest request,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.uploadMultiple(files, request, actor.getUsername()), "Assets uploaded",
                servletRequest.getRequestURI());
    }

    @GetMapping
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "Search assets")
    public ApiResponse<PagedAssetResponse> search(@RequestParam(required = false) String query,
            @RequestParam(required = false) AssetCategory category,
            @RequestParam(required = false) UUID bookId,
            @RequestParam(required = false) UUID memberId,
            @RequestParam(required = false) UUID authorId,
            @RequestParam(required = false) String uploadedBy,
            @RequestParam(required = false) String fileType,
            @RequestParam(required = false) AssetVisibility visibility,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(defaultValue = "false") Boolean includeDeleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.search(query, category, bookId, memberId, authorId, uploadedBy, fileType,
                visibility, from, to, includeDeleted, PageRequest.of(page, size, direction, sortBy)), servletRequest.getRequestURI());
    }

    @GetMapping("/{id}")
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "View asset")
    public ApiResponse<AssetDetailsResponse> get(@PathVariable UUID id, HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.get(id), servletRequest.getRequestURI());
    }

    @GetMapping("/download/{id}")
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "Download asset")
    public ApiResponse<AssetDownloadResponse> download(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.download(id, actor.getUsername()), servletRequest.getRequestURI());
    }

    @GetMapping("/preview/{id}")
    @PreAuthorize(READ_ROLES)
    @Operation(summary = "Preview asset")
    public ApiResponse<AssetDownloadResponse> preview(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.preview(id, actor.getUsername()), servletRequest.getRequestURI());
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(MANAGE_ROLES)
    @Operation(summary = "Update or replace asset")
    public ApiResponse<AssetDetailsResponse> update(@PathVariable UUID id,
            @RequestParam(required = false) MultipartFile file,
            @Valid @ModelAttribute UpdateAssetRequest request,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.update(id, file, request, actor.getUsername()), "Asset updated",
                servletRequest.getRequestURI());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    @Operation(summary = "Delete asset")
    public ApiResponse<Void> delete(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        assetService.delete(id, actor.getUsername());
        return responseBuilder.success(null, "Asset deleted", servletRequest.getRequestURI());
    }

    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    @Operation(summary = "Restore asset")
    public ApiResponse<AssetDetailsResponse> restore(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails actor,
            HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.restore(id, actor.getUsername()), "Asset restored", servletRequest.getRequestURI());
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','LIBRARY_ADMIN','LIBRARIAN')")
    @Operation(summary = "View asset statistics")
    public ApiResponse<AssetStatisticsResponse> statistics(HttpServletRequest servletRequest) {
        return responseBuilder.success(assetService.statistics(), servletRequest.getRequestURI());
    }
}
