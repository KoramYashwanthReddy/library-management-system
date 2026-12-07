package com.yashwanth.librarymanagement.modules.backup.service.impl;

import com.yashwanth.librarymanagement.modules.audit.entity.AuditEventType;
import com.yashwanth.librarymanagement.modules.audit.entity.AuditSeverity;
import com.yashwanth.librarymanagement.modules.audit.event.AuditEvent;
import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateBackupRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateRestoreRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupDownloadResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupHistoryResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupJobResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupStatisticsResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupVerificationResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.PagedBackupResponse;
import com.yashwanth.librarymanagement.modules.backup.dto.response.RestoreJobResponse;
import com.yashwanth.librarymanagement.modules.backup.engine.BackupArtifact;
import com.yashwanth.librarymanagement.modules.backup.engine.BackupEngine;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupFile;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupHistory;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupJob;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupStatus;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupType;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupVerification;
import com.yashwanth.librarymanagement.modules.backup.entity.RestoreJob;
import com.yashwanth.librarymanagement.modules.backup.entity.RestoreStatus;
import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;
import com.yashwanth.librarymanagement.modules.backup.entity.TriggerType;
import com.yashwanth.librarymanagement.modules.backup.exception.BackupException;
import com.yashwanth.librarymanagement.modules.backup.exception.BackupNotFoundException;
import com.yashwanth.librarymanagement.modules.backup.mapper.BackupMapper;
import com.yashwanth.librarymanagement.modules.backup.repository.BackupFileRepository;
import com.yashwanth.librarymanagement.modules.backup.repository.BackupHistoryRepository;
import com.yashwanth.librarymanagement.modules.backup.repository.BackupJobRepository;
import com.yashwanth.librarymanagement.modules.backup.repository.BackupVerificationRepository;
import com.yashwanth.librarymanagement.modules.backup.repository.RestoreJobRepository;
import com.yashwanth.librarymanagement.modules.backup.service.BackupService;
import com.yashwanth.librarymanagement.modules.backup.specification.BackupJobSpecifications;
import com.yashwanth.librarymanagement.modules.backup.storage.BackupStorageProvider;
import com.yashwanth.librarymanagement.modules.backup.storage.StoredBackup;
import com.yashwanth.librarymanagement.modules.backup.util.BackupNumberGenerator;
import com.yashwanth.librarymanagement.modules.backup.util.ChecksumService;
import com.yashwanth.librarymanagement.modules.backup.validator.BackupValidator;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class BackupServiceImpl implements BackupService {
    private final BackupJobRepository backupJobRepository;
    private final BackupFileRepository backupFileRepository;
    private final RestoreJobRepository restoreJobRepository;
    private final BackupHistoryRepository historyRepository;
    private final BackupVerificationRepository verificationRepository;
    private final BackupEngine backupEngine;
    private final BackupStorageProvider storageProvider;
    private final ChecksumService checksumService;
    private final BackupMapper mapper;
    private final BackupValidator validator;
    private final ApplicationEventPublisher eventPublisher;

    @Value("${library.backup.retention-days:30}")
    private int defaultRetentionDays;

    @Override
    public BackupJobResponse create(CreateBackupRequest request, TriggerType triggerType, String actor) {
        validator.ensureNoRunningBackup(backupJobRepository.existsByStatusIn(validator.runningStatuses()));
        int retentionDays = request.retentionDays() == null ? defaultRetentionDays : request.retentionDays();
        validator.ensureRetentionValid(retentionDays);
        BackupJob job = backupJobRepository.save(BackupJob.builder().backupNumber(uniqueBackupNumber())
                .backupType(request.backupType()).status(BackupStatus.RUNNING).triggerType(triggerType)
                .startedAt(Instant.now()).encrypted(false).createdBy(actor).remarks(request.remarks()).build());
        history(job, "BACKUP_STARTED", actor, "Backup workflow locked and started");
        audit("BACKUP_STARTED", job.getId(), actor, AuditSeverity.HIGH);
        try {
            BackupArtifact artifact = backupEngine.create(request.backupType());
            StoredBackup stored = storageProvider.store(job.getBackupNumber() + ".bak.gz.enc", artifact.storedContent());
            BackupFile file = BackupFile.builder().fileName(stored.fileName()).filePath(stored.filePath()).fileSize(stored.size())
                    .checksum(artifact.checksum()).encrypted(true).compressed(true).storageProvider(stored.provider())
                    .retentionUntil(LocalDate.now().plusDays(retentionDays)).build();
            job.addFile(file);
            job.setBackupSize(stored.size());
            job.setCompressionRatio(artifact.compressionRatio());
            job.setEncrypted(true);
            job.setChecksum(artifact.checksum());
            job.setStorageLocation(stored.filePath());
            job.setStatus(BackupStatus.COMPLETED);
            job.setCompletedAt(Instant.now());
            history(job, "BACKUP_COMPLETED", actor, "Backup compressed, encrypted, checksummed, and stored");
            BackupVerification verification = verify(job, file, actor);
            job.addVerification(verification);
            audit("BACKUP_COMPLETED", job.getId(), actor, AuditSeverity.HIGH);
            log.info("Backup Completed: number={} size={} checksum={}", job.getBackupNumber(), job.getBackupSize(), job.getChecksum());
            return mapper.toResponse(backupJobRepository.save(job));
        } catch (RuntimeException ex) {
            job.setStatus(BackupStatus.FAILED);
            job.setCompletedAt(Instant.now());
            history(job, "BACKUP_FAILED", actor, ex.getMessage());
            audit("BACKUP_FAILED", job.getId(), actor, AuditSeverity.CRITICAL);
            log.error("Backup Failed: number={} actor={}", job.getBackupNumber(), actor, ex);
            throw ex;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public PagedBackupResponse search(String query, BackupType type, BackupStatus status, String createdBy, Instant from,
            Instant to, StorageProvider provider, Boolean encrypted, Pageable pageable) {
        var page = backupJobRepository.findAll(BackupJobSpecifications.search(query, type, status, createdBy, from, to,
                provider, encrypted), pageable);
        return new PagedBackupResponse(page.getContent().stream().map(mapper::toResponse).toList(), page.getNumber(),
                page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public BackupJobResponse get(UUID id) {
        return mapper.toResponse(findJob(id));
    }

    @Override
    public BackupVerificationResponse verify(UUID id, String actor) {
        BackupJob job = findJob(id);
        validator.ensureCompleted(job);
        BackupFile file = activeFile(job);
        BackupVerification verification = verificationRepository.save(verify(job, file, actor));
        history(job, "VERIFICATION_COMPLETED", actor, "Checksum and encrypted payload integrity verified");
        audit("VERIFICATION_COMPLETED", id, actor, AuditSeverity.HIGH);
        return mapper.toResponse(verification);
    }

    @Override
    public RestoreJobResponse restore(UUID id, CreateRestoreRequest request, String actor) {
        BackupJob job = findJob(id);
        validator.ensureCompleted(job);
        BackupFile file = activeFile(job);
        validator.ensureRestorable(file);
        if (!"SUPER_ADMIN_APPROVED".equals(request.approvalCode())) {
            throw new BackupException("Restore operation requires SUPER_ADMIN approval");
        }
        RestoreJob restore = restoreJobRepository.save(RestoreJob.builder().restoreNumber(uniqueRestoreNumber())
                .backupFile(file).status(RestoreStatus.RUNNING).startedAt(Instant.now()).restoredBy(actor)
                .restoreLocation(request.restoreLocation() == null ? "VALIDATION_ONLY" : request.restoreLocation())
                .remarks(request.remarks()).build());
        history(job, "RESTORE_STARTED", actor, "Restore validation started");
        audit("RESTORE_STARTED", job.getId(), actor, AuditSeverity.CRITICAL);
        try {
            backupEngine.restorePayload(storageProvider.read(file.getFilePath()));
            restore.setStatus(RestoreStatus.COMPLETED);
            restore.setCompletedAt(Instant.now());
            history(job, "RESTORE_COMPLETED", actor, "Backup payload decrypted and decompressed successfully");
            audit("RESTORE_COMPLETED", job.getId(), actor, AuditSeverity.CRITICAL);
            return mapper.toResponse(restore);
        } catch (RuntimeException ex) {
            restore.setStatus(RestoreStatus.FAILED);
            restore.setCompletedAt(Instant.now());
            history(job, "RESTORE_FAILED", actor, ex.getMessage());
            audit("RESTORE_FAILED", job.getId(), actor, AuditSeverity.CRITICAL);
            throw ex;
        }
    }

    @Override
    public BackupDownloadResponse download(UUID id, String actor) {
        BackupJob job = findJob(id);
        validator.ensureCompleted(job);
        BackupFile file = activeFile(job);
        validator.ensureRestorable(file);
        history(job, "BACKUP_DOWNLOADED", actor, "Encrypted backup artifact downloaded");
        audit("BACKUP_DOWNLOADED", id, actor, AuditSeverity.HIGH);
        return BackupDownloadResponse.of(file.getId(), file.getFileName(), storageProvider.read(file.getFilePath()));
    }

    @Override
    public void delete(UUID id, String actor) {
        BackupJob job = findJob(id);
        BackupFile file = activeFile(job);
        storageProvider.delete(file.getFilePath());
        file.setDeleted(true);
        history(job, "BACKUP_DELETED", actor, "Backup artifact deleted by retention/admin workflow");
        audit("BACKUP_DELETED", id, actor, AuditSeverity.CRITICAL);
    }

    @Override
    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<BackupHistoryResponse> history(Pageable pageable) {
        return historyRepository.findAllByOrderByEventTimeDesc(pageable).map(mapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public BackupStatisticsResponse statistics() {
        long total = backupJobRepository.count();
        long failed = backupJobRepository.countByStatus(BackupStatus.FAILED);
        return new BackupStatisticsResponse(total, backupJobRepository.countByStatus(BackupStatus.COMPLETED), failed,
                backupJobRepository.countByStatus(BackupStatus.RUNNING), verificationRepository.countByVerifiedTrue(),
                backupJobRepository.totalStorageUsed(), total == 0 ? 0 : (double) failed / (double) total,
                backupJobRepository.averageCompressionRatio(),
                backupJobRepository.countByStatusGroup().stream().map(this::metric).toList(),
                backupJobRepository.countByTypeGroup().stream().map(this::metric).toList());
    }

    @Override
    public int cleanupExpired(String actor) {
        var expired = backupFileRepository.findByRetentionUntilBeforeAndDeletedFalse(LocalDate.now());
        expired.forEach(file -> {
            storageProvider.delete(file.getFilePath());
            file.setDeleted(true);
            history(file.getBackupJob(), "RETENTION_CLEANUP", actor, "Expired backup removed");
            audit("RETENTION_CLEANUP", file.getBackupJob().getId(), actor, AuditSeverity.HIGH);
        });
        return expired.size();
    }

    private BackupVerification verify(BackupJob job, BackupFile file, String actor) {
        byte[] content = storageProvider.read(file.getFilePath());
        boolean checksumMatched = file.getChecksum().equals(checksumService.sha256(content));
        boolean integrityPassed = checksumMatched && backupEngine.restorePayload(content).length > 0;
        return BackupVerification.builder().backupJob(job).verified(checksumMatched && integrityPassed)
                .checksumMatched(checksumMatched).integrityPassed(integrityPassed).verifiedBy(actor).build();
    }

    private BackupJob findJob(UUID id) {
        return backupJobRepository.findById(id).orElseThrow(() -> new BackupNotFoundException("Backup job not found"));
    }

    private BackupFile activeFile(BackupJob job) {
        return backupFileRepository.findFirstByBackupJobIdAndDeletedFalseOrderByCreatedAtDesc(job.getId())
                .orElseGet(() -> job.getFiles().stream().filter(file -> !file.isDeleted()).findFirst()
                        .orElseThrow(() -> new BackupNotFoundException("Backup file not found")));
    }

    private void history(BackupJob job, String event, String actor, String remarks) {
        job.addHistory(BackupHistory.builder().event(event).performedBy(actor).remarks(remarks).build());
    }

    private String uniqueBackupNumber() {
        String number;
        do {
            number = BackupNumberGenerator.backupNumber();
        } while (backupJobRepository.existsByBackupNumberIgnoreCase(number));
        return number;
    }

    private String uniqueRestoreNumber() {
        String number;
        do {
            number = BackupNumberGenerator.restoreNumber();
        } while (restoreJobRepository.existsByRestoreNumberIgnoreCase(number));
        return number;
    }

    private BackupStatisticsResponse.Metric metric(Object[] row) {
        return new BackupStatisticsResponse.Metric(String.valueOf(row[0]), ((Number) row[1]).longValue());
    }

    private void audit(String action, UUID id, String actor, AuditSeverity severity) {
        eventPublisher.publishEvent(AuditEvent.builder().eventType(AuditEventType.SYSTEM_EVENT).action(action)
                .moduleName("BACKUP_RECOVERY").entityName("BackupJob").entityId(id == null ? null : id.toString())
                .username(actor).severity(severity).remarks("Backup and disaster recovery workflow event").build());
    }
}
