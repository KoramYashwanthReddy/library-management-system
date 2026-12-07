package com.yashwanth.librarymanagement.modules.vendor.dto.response;

import com.yashwanth.librarymanagement.modules.vendor.entity.VendorStatus;
import com.yashwanth.librarymanagement.modules.vendor.entity.VendorType;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record VendorResponse(UUID id, String vendorCode, String vendorName, String legalName, VendorType vendorType,
        String gstNumber, String panNumber, String email, String phone, String website, String registrationNumber,
        VendorStatus status, BigDecimal rating, boolean preferredVendor, UUID branchId, String branchName,
        UUID categoryId, String categoryName, Instant createdAt, Instant updatedAt) {}
