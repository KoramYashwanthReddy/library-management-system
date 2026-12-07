package com.yashwanth.librarymanagement.modules.digitallibrary.dto.response;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.LicenseType;
import java.time.LocalDate;
import java.util.UUID;

public record DigitalLicenseResponse(UUID id, UUID digitalAssetId, String assetTitle, String assetCode,
        LicenseType licenseType, int maxConcurrentUsers, LocalDate startDate, LocalDate endDate, boolean renewable,
        String provider) {
}
