package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalDownloadLog;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DigitalDownloadLogRepository extends JpaRepository<DigitalDownloadLog, UUID> {
}
