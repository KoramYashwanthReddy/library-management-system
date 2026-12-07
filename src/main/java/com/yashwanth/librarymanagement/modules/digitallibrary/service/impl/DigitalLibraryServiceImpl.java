package com.yashwanth.librarymanagement.modules.digitallibrary.service.impl;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;
import com.yashwanth.librarymanagement.modules.author.repository.AuthorRepository;
import com.yashwanth.librarymanagement.modules.book.repository.BookRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.drm.DrmProvider;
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
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalLibraryReportResponse.DigitalLibraryReportAsset;
import com.yashwanth.librarymanagement.modules.digitallibrary.dto.response.DigitalLicenseResponse;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.AssetType;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.BorrowStatus;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalAnnotation;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalAssetStatus;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalAssetVersion;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalBookmark;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalBorrow;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalCollection;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalDownloadLog;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLibraryAsset;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.MediaStreamingSession;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.ReadingProgress;
import com.yashwanth.librarymanagement.modules.digitallibrary.entity.Visibility;
import com.yashwanth.librarymanagement.modules.digitallibrary.exception.DigitalLibraryException;
import com.yashwanth.librarymanagement.modules.digitallibrary.mapper.DigitalLibraryMapper;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.DigitalAnnotationRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.DigitalLibraryAssetRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.DigitalBookmarkRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.DigitalBorrowRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.DigitalCollectionRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.DigitalDownloadLogRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.DigitalLicenseRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.MediaStreamingSessionRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.repository.ReadingProgressRepository;
import com.yashwanth.librarymanagement.modules.digitallibrary.service.DigitalLibraryService;
import com.yashwanth.librarymanagement.modules.digitallibrary.storage.DigitalStorageProviderClient;
import com.yashwanth.librarymanagement.modules.digitallibrary.storage.StoredDigitalObject;
import com.yashwanth.librarymanagement.modules.digitallibrary.validator.DigitalLibraryValidator;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import com.yashwanth.librarymanagement.modules.publisher.repository.PublisherRepository;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
@Transactional
public class DigitalLibraryServiceImpl implements DigitalLibraryService {
    private final DigitalLibraryAssetRepository assetRepository;
    private final DigitalBorrowRepository borrowRepository;
    private final DigitalLicenseRepository licenseRepository;
    private final DigitalBookmarkRepository bookmarkRepository;
    private final DigitalAnnotationRepository annotationRepository;
    private final ReadingProgressRepository progressRepository;
    private final DigitalDownloadLogRepository downloadLogRepository;
    private final MediaStreamingSessionRepository streamingSessionRepository;
    private final DigitalCollectionRepository collectionRepository;
    private final MemberRepository memberRepository;
    private final BookRepository bookRepository;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final DigitalStorageProviderClient storageProvider;
    private final DrmProvider drmProvider;
    private final DigitalLibraryValidator validator;
    private final DigitalLibraryMapper mapper;

    @Override
    public DigitalAssetResponse create(CreateDigitalAssetRequest request, String actor) {
        validator.validateFormat(request.fileFormat());
        DigitalLibraryAsset asset = DigitalLibraryAsset.builder().assetCode(uniqueCode()).title(request.title()).subtitle(request.subtitle())
                .description(request.description()).book(request.bookId() == null ? null : bookRepository.findById(request.bookId()).orElseThrow())
                .author(request.authorId() == null ? null : authorRepository.findById(request.authorId()).orElseThrow())
                .publisher(request.publisherId() == null ? null : publisherRepository.findById(request.publisherId()).orElseThrow())
                .isbn(request.isbn()).assetType(request.assetType()).fileFormat(request.fileFormat().toUpperCase())
                .language(request.language()).pageCount(request.pageCount()).duration(request.duration()).thumbnailUrl(request.thumbnailUrl())
                .previewUrl(request.previewUrl()).visibility(request.visibility()).status(DigitalAssetStatus.DRAFT).build();
        return mapper.toResponse(assetRepository.save(asset));
    }

    @Override
    public DigitalAssetResponse createAndUpload(CreateDigitalAssetRequest request, MultipartFile file, String changeLog, String actor) {
        DigitalAssetResponse created = create(request, actor);
        return upload(created.id(), file, changeLog, actor);
    }

    @Override
    public List<DigitalAssetResponse> bulkUpload(List<MultipartFile> files, AssetType assetType, Visibility visibility,
            String description, String actor) {
        if (files == null || files.isEmpty()) {
            throw new DigitalLibraryException("At least one file is required");
        }
        List<DigitalAssetResponse> uploaded = new ArrayList<>();
        for (MultipartFile file : files) {
            String format = fileFormat(file.getOriginalFilename());
            CreateDigitalAssetRequest request = new CreateDigitalAssetRequest(titleFromFileName(file.getOriginalFilename()), null,
                    description, null, null, null, null, assetType, format, null, null, null, null, null, visibility);
            uploaded.add(createAndUpload(request, file, "Bulk upload", actor));
        }
        return uploaded;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<DigitalAssetResponse> search(String query, AssetType assetType, Pageable pageable) {
        return assetRepository.findAll((root, cq, cb) -> {
            var predicate = cb.conjunction();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.toLowerCase() + "%";
                predicate = cb.and(predicate, cb.or(cb.like(cb.lower(root.get("title")), like),
                        cb.like(cb.lower(root.get("isbn")), like), cb.like(cb.lower(root.get("description")), like)));
            }
            if (assetType != null) {
                predicate = cb.and(predicate, cb.equal(root.get("assetType"), assetType));
            }
            return predicate;
        }, pageable).map(mapper::toResponse);
    }

    @Override @Transactional(readOnly = true)
    public DigitalAssetResponse get(UUID id) { return mapper.toResponse(find(id)); }

    @Override
    public DigitalAssetResponse update(UUID id, UpdateDigitalAssetRequest request) {
        DigitalLibraryAsset asset = find(id);
        asset.setTitle(request.title());
        asset.setSubtitle(request.subtitle());
        asset.setDescription(request.description());
        asset.setThumbnailUrl(request.thumbnailUrl());
        asset.setPreviewUrl(request.previewUrl());
        asset.setVisibility(request.visibility());
        asset.setStatus(request.status());
        return mapper.toResponse(asset);
    }

    @Override
    public void archive(UUID id) {
        find(id).setStatus(DigitalAssetStatus.ARCHIVED);
    }

    @Override
    public DigitalAssetResponse upload(UUID id, MultipartFile file, String changeLog, String actor) {
        DigitalLibraryAsset asset = find(id);
        validator.validateFormat(asset.getFileFormat());
        if (file == null || file.isEmpty()) {
            throw new DigitalLibraryException("Digital resource file is required");
        }
        try {
            StoredDigitalObject stored = storageProvider.store(UUID.randomUUID() + "-" + file.getOriginalFilename(), file.getBytes());
            asset.setStorageProvider(stored.provider());
            asset.setStoragePath(stored.storagePath());
            asset.setFileSize(stored.size());
            asset.setChecksum(stored.checksum());
            asset.setVersion(asset.getVersion() + 1);
            asset.setStatus(DigitalAssetStatus.ACTIVE);
            asset.addVersion(DigitalAssetVersion.builder().versionNumber(asset.getVersion()).filePath(stored.storagePath())
                    .checksum(stored.checksum()).uploadedBy(actor).changeLog(changeLog).build());
            return mapper.toResponse(asset);
        } catch (Exception ex) {
            throw new DigitalLibraryException("Unable to upload digital asset content");
        }
    }

    @Override
    public DigitalBorrowResponse borrow(UUID id, UUID memberId) {
        DigitalLibraryAsset asset = find(id);
        validator.ensureActive(asset);
        Member member = member(memberId);
        var license = licenseRepository.findFirstByDigitalAssetIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(id, LocalDate.now(), LocalDate.now())
                .orElseThrow(() -> new DigitalLibraryException("No valid digital license found"));
        validator.validateLicense(license, borrowRepository.countByDigitalAssetIdAndStatus(id, BorrowStatus.ACTIVE));
        DigitalBorrow borrow = borrowRepository.save(DigitalBorrow.builder().digitalAsset(asset).member(member)
                .expiryDate(Instant.now().plus(14, ChronoUnit.DAYS)).build());
        return mapper.toResponse(borrow);
    }

    @Override
    public DigitalBorrowResponse returnBorrow(UUID id, UUID memberId) {
        DigitalBorrow borrow = borrowRepository.findFirstByMemberIdAndDigitalAssetIdAndStatus(memberId, id, BorrowStatus.ACTIVE)
                .orElseThrow(() -> new DigitalLibraryException("Active digital borrow not found"));
        borrow.setStatus(BorrowStatus.RETURNED);
        return mapper.toResponse(borrow);
    }

    @Override
    public DigitalAccessResponse download(UUID id, UUID memberId, String device, String ipAddress) {
        DigitalBorrow borrow = activeBorrow(id, memberId);
        byte[] content = storageProvider.read(borrow.getDigitalAsset().getStoragePath());
        borrow.setDownloadCount(borrow.getDownloadCount() + 1);
        borrow.setLastAccessed(Instant.now());
        downloadLogRepository.save(DigitalDownloadLog.builder().member(borrow.getMember()).digitalAsset(borrow.getDigitalAsset())
                .device(device).ipAddress(ipAddress).build());
        return new DigitalAccessResponse(id, borrow.getDigitalAsset().getTitle(), "application/octet-stream", null,
                drmProvider.issueAccessToken(borrow.getDigitalAsset(), borrow.getMember(), "DOWNLOAD"), content);
    }

    @Override
    @Transactional(readOnly = true)
    public DigitalAccessResponse content(UUID id) {
        DigitalLibraryAsset asset = find(id);
        if (asset.getStoragePath() == null || asset.getStoragePath().isBlank()) {
            throw new DigitalLibraryException("No uploaded file is available for this digital resource");
        }
        byte[] content = storageProvider.read(asset.getStoragePath());
        return new DigitalAccessResponse(id, fileName(asset), contentType(asset.getFileFormat()), null, "INLINE", content);
    }

    @Override
    public DigitalAccessResponse preview(UUID id, UUID memberId) {
        DigitalLibraryAsset asset = find(id);
        return new DigitalAccessResponse(id, asset.getTitle(), "application/octet-stream", asset.getPreviewUrl(), "PREVIEW", null);
    }

    @Override
    public DigitalAccessResponse stream(UUID id, UUID memberId, String device) {
        DigitalBorrow borrow = activeBorrow(id, memberId);
        streamingSessionRepository.save(MediaStreamingSession.builder().member(borrow.getMember()).digitalAsset(borrow.getDigitalAsset())
                .device(device).streamQuality("AUTO").build());
        return new DigitalAccessResponse(id, borrow.getDigitalAsset().getTitle(), "application/octet-stream",
                borrow.getDigitalAsset().getStoragePath(), drmProvider.issueAccessToken(borrow.getDigitalAsset(), borrow.getMember(), "STREAM"), null);
    }

    @Override
    public void bookmark(CreateBookmarkRequest request) {
        bookmarkRepository.save(DigitalBookmark.builder().member(member(request.memberId())).digitalAsset(find(request.digitalAssetId()))
                .pageNumber(request.pageNumber()).chapter(request.chapter()).note(request.note()).build());
    }

    @Override
    public void annotation(CreateAnnotationRequest request) {
        annotationRepository.save(DigitalAnnotation.builder().member(member(request.memberId())).digitalAsset(find(request.digitalAssetId()))
                .pageNumber(request.pageNumber()).highlightText(request.highlightText()).annotation(request.annotation()).color(request.color()).build());
    }

    @Override
    public void progress(ReadingProgressRequest request) {
        ReadingProgress progress = progressRepository.findByMemberIdAndDigitalAssetId(request.memberId(), request.digitalAssetId())
                .orElseGet(() -> ReadingProgress.builder().member(member(request.memberId())).digitalAsset(find(request.digitalAssetId())).build());
        progress.setCurrentPage(request.currentPage());
        progress.setPercentageCompleted(request.percentageCompleted());
        progress.setReadingTime(request.readingTime());
        progress.setLastReadAt(Instant.now());
        progressRepository.save(progress);
    }

    @Override @Transactional(readOnly = true)
    public List<DigitalCollection> collections() { return collectionRepository.findAll(); }

    @Override
    @Transactional(readOnly = true)
    public DigitalLibrarySummaryResponse summary() {
        Map<AssetType, Long> resourcesByType = new EnumMap<>(AssetType.class);
        for (AssetType type : AssetType.values()) {
            resourcesByType.put(type, assetRepository.countByAssetType(type));
        }
        LocalDate today = LocalDate.now();
        return new DigitalLibrarySummaryResponse(assetRepository.count(), resourcesByType, assetRepository.sumFileSize(),
                borrowRepository.count(), borrowRepository.countByStatus(BorrowStatus.ACTIVE), downloadLogRepository.count(),
                collectionRepository.count(), licenseRepository.count(),
                licenseRepository.countByStartDateLessThanEqualAndEndDateGreaterThanEqual(today, today));
    }

    @Override
    @Transactional(readOnly = true)
    public DigitalLibraryReportResponse report() {
        List<DigitalLibraryAsset> assets = assetRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        DigitalLibrarySummaryResponse summary = summary();
        Map<String, Long> byType = assets.stream().collect(Collectors.groupingBy(a -> a.getAssetType().name(), LinkedHashMap::new, Collectors.counting()));
        Map<String, Long> byStatus = assets.stream().collect(Collectors.groupingBy(a -> a.getStatus().name(), LinkedHashMap::new, Collectors.counting()));
        Map<String, Long> byVisibility = assets.stream().collect(Collectors.groupingBy(a -> a.getVisibility().name(), LinkedHashMap::new, Collectors.counting()));
        Map<String, Long> byFormat = assets.stream().collect(Collectors.groupingBy(a -> a.getFileFormat() == null ? "UNKNOWN" : a.getFileFormat(), LinkedHashMap::new, Collectors.counting()));
        List<DigitalLibraryReportAsset> recent = assets.stream().limit(10).map(this::reportAsset).toList();
        return new DigitalLibraryReportResponse(summary.totalResources(), count(byStatus, DigitalAssetStatus.ACTIVE.name()),
                count(byStatus, DigitalAssetStatus.DRAFT.name()), count(byStatus, DigitalAssetStatus.ARCHIVED.name()),
                count(byStatus, DigitalAssetStatus.SUSPENDED.name()), summary.totalStorageBytes(), summary.totalBorrows(),
                summary.activeBorrows(), summary.totalDownloads(), summary.totalCollections(), summary.totalLicenses(),
                summary.activeLicenses(), byType, byStatus, byVisibility, byFormat, recent, Instant.now());
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportReport() {
        List<DigitalLibraryAsset> assets = assetRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        StringBuilder csv = new StringBuilder();
        csv.append("Asset Code,Title,Type,Format,Visibility,Status,File Size,Language,Pages,Duration,Version,Created,Updated\n");
        assets.forEach(asset -> csv
                .append(csv(asset.getAssetCode())).append(',')
                .append(csv(asset.getTitle())).append(',')
                .append(csv(asset.getAssetType())).append(',')
                .append(csv(asset.getFileFormat())).append(',')
                .append(csv(asset.getVisibility())).append(',')
                .append(csv(asset.getStatus())).append(',')
                .append(asset.getFileSize()).append(',')
                .append(csv(asset.getLanguage())).append(',')
                .append(csv(asset.getPageCount())).append(',')
                .append(csv(asset.getDuration())).append(',')
                .append(asset.getVersion()).append(',')
                .append(csv(asset.getCreatedAt())).append(',')
                .append(csv(asset.getUpdatedAt())).append('\n'));
        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DigitalLicenseResponse> licenses() {
        return licenseRepository.findAllByOrderByEndDateAsc().stream()
                .map(license -> new DigitalLicenseResponse(license.getId(), license.getDigitalAsset().getId(),
                        license.getDigitalAsset().getTitle(), license.getDigitalAsset().getAssetCode(),
                        license.getLicenseType(), license.getMaxConcurrentUsers(), license.getStartDate(), license.getEndDate(),
                        license.isRenewable(), license.getProvider()))
                .toList();
    }

    private DigitalBorrow activeBorrow(UUID id, UUID memberId) {
        DigitalBorrow borrow = borrowRepository.findFirstByMemberIdAndDigitalAssetIdAndStatus(memberId, id, BorrowStatus.ACTIVE)
                .orElseThrow(() -> new DigitalLibraryException("Active digital borrow not found"));
        if (borrow.getExpiryDate().isBefore(Instant.now())) {
            borrow.setStatus(BorrowStatus.EXPIRED);
            throw new DigitalLibraryException("Digital borrow has expired");
        }
        return borrow;
    }

    private DigitalLibraryAsset find(UUID id) {
        return assetRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Digital asset not found"));
    }

    private Member member(UUID id) {
        return memberRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Member not found"));
    }

    private String uniqueCode() {
        String code;
        do { code = "DL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(); }
        while (assetRepository.existsByAssetCodeIgnoreCase(code));
        return code;
    }

    private String fileFormat(String fileName) {
        if (fileName == null || !fileName.contains(".")) {
            throw new DigitalLibraryException("Uploaded file must include a file extension");
        }
        String extension = fileName.substring(fileName.lastIndexOf('.') + 1).toUpperCase();
        validator.validateFormat(extension);
        return extension;
    }

    private String titleFromFileName(String fileName) {
        if (fileName == null || fileName.isBlank()) {
            return "Untitled digital resource";
        }
        String baseName = fileName.contains(".") ? fileName.substring(0, fileName.lastIndexOf('.')) : fileName;
        return baseName.replace('-', ' ').replace('_', ' ').trim();
    }

    private String fileName(DigitalLibraryAsset asset) {
        String extension = asset.getFileFormat() == null ? "bin" : asset.getFileFormat().toLowerCase();
        String safeTitle = asset.getTitle() == null ? "digital-resource" : asset.getTitle().replaceAll("[^a-zA-Z0-9._-]+", "-");
        return safeTitle + "." + extension;
    }

    private DigitalLibraryReportAsset reportAsset(DigitalLibraryAsset asset) {
        return new DigitalLibraryReportAsset(asset.getAssetCode(), asset.getTitle(), asset.getAssetType().name(),
                asset.getFileFormat(), asset.getVisibility().name(), asset.getStatus().name(), asset.getFileSize(),
                asset.getCreatedAt(), asset.getUpdatedAt());
    }

    private long count(Map<String, Long> map, String key) {
        return map.getOrDefault(key, 0L);
    }

    private String csv(Object value) {
        if (value == null) {
            return "";
        }
        return "\"" + String.valueOf(value).replace("\"", "\"\"") + "\"";
    }

    private String contentType(String format) {
        return switch ((format == null ? "" : format).toUpperCase()) {
            case "PDF" -> "application/pdf";
            case "EPUB" -> "application/epub+zip";
            case "MOBI" -> "application/x-mobipocket-ebook";
            case "MP3" -> "audio/mpeg";
            case "AAC" -> "audio/aac";
            case "WAV" -> "audio/wav";
            case "MP4" -> "video/mp4";
            case "WEBM" -> "video/webm";
            case "MOV" -> "video/quicktime";
            case "JPEG", "JPG" -> "image/jpeg";
            case "PNG" -> "image/png";
            case "TXT" -> "text/plain";
            case "HTML" -> "text/html";
            case "XML" -> "application/xml";
            case "CSV" -> "text/csv";
            case "DOC" -> "application/msword";
            case "DOCX" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "PPT" -> "application/vnd.ms-powerpoint";
            case "PPTX" -> "application/vnd.openxmlformats-officedocument.presentationml.presentation";
            case "XLS" -> "application/vnd.ms-excel";
            case "XLSX" -> "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            case "ZIP" -> "application/zip";
            default -> "application/octet-stream";
        };
    }
}
