package com.yashwanth.librarymanagement.modules.digitallibrary.repository;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLicense;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DigitalLicenseRepository extends JpaRepository<DigitalLicense, UUID> {
    Optional<DigitalLicense> findFirstByDigitalAssetIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(UUID digitalAssetId,
            LocalDate startDate, LocalDate endDate);
    long countByStartDateLessThanEqualAndEndDateGreaterThanEqual(LocalDate startDate, LocalDate endDate);
    List<DigitalLicense> findAllByOrderByEndDateAsc();
}
