package com.yashwanth.librarymanagement.modules.backup.service.impl;

import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateBackupRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.request.CreateBackupScheduleRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.request.UpdateBackupScheduleRequest;
import com.yashwanth.librarymanagement.modules.backup.dto.response.BackupScheduleResponse;
import com.yashwanth.librarymanagement.modules.backup.entity.BackupSchedule;
import com.yashwanth.librarymanagement.modules.backup.entity.StorageProvider;
import com.yashwanth.librarymanagement.modules.backup.entity.TriggerType;
import com.yashwanth.librarymanagement.modules.backup.exception.BackupNotFoundException;
import com.yashwanth.librarymanagement.modules.backup.mapper.BackupMapper;
import com.yashwanth.librarymanagement.modules.backup.repository.BackupScheduleRepository;
import com.yashwanth.librarymanagement.modules.backup.service.BackupScheduleService;
import com.yashwanth.librarymanagement.modules.backup.service.BackupService;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.support.CronExpression;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class BackupScheduleServiceImpl implements BackupScheduleService {
    private final BackupScheduleRepository repository;
    private final BackupService backupService;
    private final BackupMapper mapper;

    @Override
    public BackupScheduleResponse create(CreateBackupScheduleRequest request) {
        BackupSchedule schedule = BackupSchedule.builder().scheduleName(request.scheduleName()).backupType(request.backupType())
                .cronExpression(request.cronExpression()).enabled(request.enabled()).nextExecution(next(request.cronExpression())).build();
        return mapper.toResponse(repository.save(schedule));
    }

    @Override
    public BackupScheduleResponse update(UUID id, UpdateBackupScheduleRequest request) {
        BackupSchedule schedule = repository.findById(id).orElseThrow(() -> new BackupNotFoundException("Backup schedule not found"));
        schedule.setScheduleName(request.scheduleName());
        schedule.setBackupType(request.backupType());
        schedule.setCronExpression(request.cronExpression());
        schedule.setEnabled(request.enabled());
        schedule.setNextExecution(next(request.cronExpression()));
        return mapper.toResponse(schedule);
    }

    @Override
    public void delete(UUID id) {
        repository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BackupScheduleResponse> list() {
        return repository.findAll().stream().map(mapper::toResponse).toList();
    }

    @Override
    public void executeDueSchedules() {
        Instant now = Instant.now();
        repository.findByEnabledTrue().stream()
                .filter(schedule -> schedule.getNextExecution() == null || !schedule.getNextExecution().isAfter(now))
                .forEach(schedule -> {
                    backupService.create(new CreateBackupRequest(schedule.getBackupType(), StorageProvider.LOCAL, null,
                            "Scheduled backup: " + schedule.getScheduleName()), TriggerType.SCHEDULED, "SYSTEM");
                    schedule.setLastExecution(now);
                    schedule.setNextExecution(next(schedule.getCronExpression()));
                });
    }

    private Instant next(String cronExpression) {
        return CronExpression.parse(cronExpression).next(Instant.now());
    }
}
