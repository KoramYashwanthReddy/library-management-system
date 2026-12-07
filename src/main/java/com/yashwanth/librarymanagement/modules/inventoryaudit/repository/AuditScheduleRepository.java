package com.yashwanth.librarymanagement.modules.inventoryaudit.repository;

import com.yashwanth.librarymanagement.modules.inventoryaudit.entity.AuditSchedule;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditScheduleRepository extends JpaRepository<AuditSchedule, UUID> {}
