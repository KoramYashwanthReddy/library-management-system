package com.yashwanth.librarymanagement.modules.report.repository;

import com.yashwanth.librarymanagement.modules.report.entity.GeneratedReport;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface GeneratedReportRepository extends JpaRepository<GeneratedReport, UUID>, JpaSpecificationExecutor<GeneratedReport> {
    boolean existsByReportNumberIgnoreCase(String reportNumber);

    long deleteByDeletedTrueAndUpdatedAtBefore(Instant cutoff);
}
