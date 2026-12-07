package com.yashwanth.librarymanagement.modules.asset.service.impl;

import com.yashwanth.librarymanagement.common.exception.ResourceNotFoundException;
import com.yashwanth.librarymanagement.modules.asset.dto.request.UpdateAssetRequest;
import com.yashwanth.librarymanagement.modules.asset.dto.request.UploadAssetRequest;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetDetailsResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetDownloadResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.AssetStatisticsResponse;
import com.yashwanth.librarymanagement.modules.asset.dto.response.PagedAssetResponse;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetCategory;
import com.yashwanth.librarymanagement.modules.asset.entity.AssetVisibility;
import com.yashwanth.librarymanagement.modules.asset.entity.DigitalAsset;
import com.yashwanth.librarymanagement.modules.asset.entity.VirusScanStatus;
import com.yashwanth.librarymanagement.modules.asset.exception.AssetNotFoundException;
import com.yashwanth.librarymanagement.modules.asset.exception.DuplicateAssetException;
import com.yashwanth.librarymanagement.modules.asset.exception.InvalidFileException;
import com.yashwanth.librarymanagement.modules.asset.mapper.DigitalAssetMapper;
import com.yashwanth.librarymanagement.modules.asset.repository.DigitalAssetRepository;
import com.yashwanth.librarymanagement.modules.asset.service.DigitalAssetService;
import com.yashwanth.librarymanagement.modules.asset.specification.DigitalAssetSpecifications;
import com.yashwanth.librarymanagement.modules.asset.storage.AssetStorageProvider;
import com.yashwanth.librarymanagement.modules.asset.storage.StoredObject;
import com.yashwanth.librarymanagement.modules.asset.util.AssetNumberGenerator;
import com.yashwanth.librarymanagement.modules.asset.util.ChecksumUtil;
import com.yashwanth.librarymanagement.modules.asset.util.FileNameUtil;
import com.yashwanth.librarymanagement.modules.asset.validator.AssetFileValidator;
import com.yashwanth.librarymanagement.modules.author.entity.Author;
import com.yashwanth.librarymanagement.modules.author.repository.AuthorRepository;
import com.yashwanth.librarymanagement.modules.book.entity.Book;
import com.yashwanth.librarymanagement.modules.book.repository.BookRepository;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import java.io.IOException;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
public class DigitalAssetServiceImpl implements DigitalAssetService {
    private final DigitalAssetRepository repository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final AuthorRepository authorRepository;
    private final AssetStorageProvider storageProvider;
    private final AssetFileValidator validator;
    private final DigitalAssetMapper mapper;

    @Override
    @Transactional
    public AssetDetailsResponse upload(MultipartFile file, UploadAssetRequest request, String actor) {
        FilePayload payload = payload(file);
        repository.findByChecksumAndDeletedFalse(payload.checksum()).ifPresent(existing -> {
            storageProvider.delete(payload.storedObject().storagePath());
            throw new DuplicateAssetException(existing.getChecksum());
        });
        DigitalAsset saved = repository.save(buildAsset(payload, request, actor, 1));
        log.info("Asset Uploaded: assetNumber={} file={} actor={}", saved.getAssetNumber(), saved.getOriginalFileName(), actor);
        return mapper.toDetails(saved);
    }

    @Override
    @Transactional
    public List<AssetDetailsResponse> uploadMultiple(List<MultipartFile> files, UploadAssetRequest request, String actor) {
        if (files == null || files.isEmpty()) {
            throw new InvalidFileException("At least one file is required");
        }
        return files.stream().map(file -> upload(file, request, actor)).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PagedAssetResponse search(String query, AssetCategory category, UUID bookId, UUID memberId, UUID authorId,
            String uploadedBy, String fileType, AssetVisibility visibility, Instant from, Instant to, Boolean includeDeleted,
            Pageable pageable) {
        var page = repository.findAll(DigitalAssetSpecifications.search(query, category, bookId, memberId, authorId, uploadedBy,
                fileType, visibility, from, to, includeDeleted), pageable);
        return new PagedAssetResponse(page.getContent().stream().map(mapper::toResponse).toList(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public AssetDetailsResponse get(UUID id) {
        return mapper.toDetails(findActive(id));
    }

    @Override
    @Transactional
    public AssetDownloadResponse download(UUID id, String actor) {
        DigitalAsset asset = findActive(id);
        byte[] content = storageProvider.read(asset.getStoragePath());
        asset.setDownloadCount(asset.getDownloadCount() + 1);
        asset.setLastDownloaded(Instant.now());
        repository.save(asset);
        log.info("Asset Downloaded: assetNumber={} actor={}", asset.getAssetNumber(), actor);
        return AssetDownloadResponse.of(asset.getId(), asset.getOriginalFileName(), asset.getMimeType(), content);
    }

    @Override
    @Transactional(readOnly = true)
    public AssetDownloadResponse preview(UUID id, String actor) {
        DigitalAsset asset = findActive(id);
        byte[] content = storageProvider.read(asset.getStoragePath());
        log.info("Preview Generated: assetNumber={} actor={}", asset.getAssetNumber(), actor);
        return AssetDownloadResponse.of(asset.getId(), asset.getOriginalFileName(), asset.getMimeType(), content);
    }

    @Override
    @Transactional
    public AssetDetailsResponse update(UUID id, MultipartFile replacement, UpdateAssetRequest request, String actor) {
        DigitalAsset asset = findActive(id);
        if (replacement != null && !replacement.isEmpty()) {
            FilePayload payload = payload(replacement);
            repository.findByChecksumAndDeletedFalse(payload.checksum())
                    .filter(existing -> !existing.getId().equals(asset.getId()))
                    .ifPresent(existing -> {
                        storageProvider.delete(payload.storedObject().storagePath());
                        throw new DuplicateAssetException(existing.getChecksum());
                    });
            asset.setOriginalFileName(payload.originalFileName());
            asset.setStoredFileName(payload.storedFileName());
            asset.setFileExtension(payload.extension());
            asset.setMimeType(payload.mimeType());
            asset.setFileSize(payload.bytes().length);
            asset.setChecksum(payload.checksum());
            asset.setStorageProvider(payload.storedObject().provider());
            asset.setStoragePath(payload.storedObject().storagePath());
            asset.setVersion(asset.getVersion() + 1);
            asset.setVirusScanStatus(VirusScanStatus.CLEAN);
        }
        asset.setAssetCategory(request.assetCategory());
        asset.setAssetType(assetType(request.assetCategory()));
        asset.setVisibility(request.visibility());
        asset.setBook(resolveBook(request.bookId()));
        asset.setMember(resolveMember(request.memberId()));
        asset.setAuthor(resolveAuthor(request.authorId()));
        asset.setRemarks(request.remarks());
        asset.setUpdatedBy(actor);
        DigitalAsset saved = repository.save(asset);
        log.info("Asset Updated: assetNumber={} actor={}", saved.getAssetNumber(), actor);
        return mapper.toDetails(saved);
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        DigitalAsset asset = findActive(id);
        asset.setDeleted(true);
        asset.setUpdatedBy(actor);
        repository.save(asset);
        log.info("Asset Deleted: assetNumber={} actor={}", asset.getAssetNumber(), actor);
    }

    @Override
    @Transactional
    public AssetDetailsResponse restore(UUID id, String actor) {
        DigitalAsset asset = repository.findById(id).orElseThrow(() -> new AssetNotFoundException(id));
        asset.setDeleted(false);
        asset.setUpdatedBy(actor);
        return mapper.toDetails(repository.save(asset));
    }

    @Override
    @Transactional(readOnly = true)
    public AssetStatisticsResponse statistics() {
        return new AssetStatisticsResponse(repository.count(), repository.totalStorageUsed(), repository.totalDownloads(),
                repository.assetsByCategory().stream().map(this::metric).toList(),
                repository.assetsByType().stream().map(this::metric).toList(),
                repository.findByDeletedFalseOrderByDownloadCountDesc(PageRequest.of(0, 10)).stream().map(mapper::toResponse).toList(),
                repository.findByDeletedFalseOrderByFileSizeDesc(PageRequest.of(0, 10)).stream().map(mapper::toResponse).toList(),
                List.of(new AssetStatisticsResponse.Metric(LocalDate.now().toString(), repository.totalStorageUsed())));
    }

    private FilePayload payload(MultipartFile file) {
        validator.validate(file);
        try {
            byte[] bytes = file.getBytes();
            String checksum = ChecksumUtil.sha256(bytes);
            String original = FileNameUtil.normalizeOriginal(file.getOriginalFilename());
            String extension = FileNameUtil.extension(original);
            String storedName = FileNameUtil.storedName(extension);
            StoredObject stored = storageProvider.store(storedName, bytes, file.getContentType());
            return new FilePayload(original, storedName, extension, file.getContentType(), checksum, bytes, stored);
        } catch (IOException ex) {
            throw new InvalidFileException("Unable to read uploaded file");
        }
    }

    private DigitalAsset buildAsset(FilePayload payload, UploadAssetRequest request, String actor, int version) {
        StoredObject stored = payload.storedObject();
        return DigitalAsset.builder()
                .assetNumber(uniqueAssetNumber())
                .originalFileName(payload.originalFileName())
                .storedFileName(payload.storedFileName())
                .fileExtension(payload.extension())
                .mimeType(payload.mimeType())
                .fileSize(payload.bytes().length)
                .checksum(payload.checksum())
                .storageProvider(stored.provider())
                .storagePath(stored.storagePath())
                .downloadUrl(stored.downloadUrl())
                .previewUrl(stored.previewUrl())
                .thumbnailUrl(stored.thumbnailUrl())
                .version(version)
                .assetCategory(request.assetCategory())
                .assetType(assetType(request.assetCategory()))
                .book(resolveBook(request.bookId()))
                .member(resolveMember(request.memberId()))
                .author(resolveAuthor(request.authorId()))
                .uploadedBy(actor)
                .visibility(request.visibility())
                .virusScanStatus(VirusScanStatus.CLEAN)
                .remarks(request.remarks())
                .createdBy(actor)
                .updatedBy(actor)
                .build();
    }

    private DigitalAsset findActive(UUID id) {
        return repository.findById(id).filter(asset -> !asset.isDeleted()).orElseThrow(() -> new AssetNotFoundException(id));
    }

    private Book resolveBook(UUID id) {
        return id == null ? null : bookRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Book not found"));
    }

    private Member resolveMember(UUID id) {
        return id == null ? null : memberRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Member not found"));
    }

    private Author resolveAuthor(UUID id) {
        return id == null ? null : authorRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Author not found"));
    }

    private String uniqueAssetNumber() {
        String assetNumber;
        do {
            assetNumber = AssetNumberGenerator.assetNumber();
        } while (repository.existsByAssetNumberIgnoreCase(assetNumber));
        return assetNumber;
    }

    private String assetType(AssetCategory category) {
        return category == null ? "GENERAL" : category.name();
    }

    private AssetStatisticsResponse.Metric metric(Object[] row) {
        return new AssetStatisticsResponse.Metric(String.valueOf(row[0]), ((Number) row[1]).longValue());
    }

    private record FilePayload(String originalFileName, String storedFileName, String extension, String mimeType, String checksum,
            byte[] bytes, StoredObject storedObject) {
    }
}
