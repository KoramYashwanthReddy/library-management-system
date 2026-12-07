package com.yashwanth.librarymanagement.modules.vendor.dto.request;

import com.yashwanth.librarymanagement.modules.vendor.entity.VendorType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.util.UUID;

public record UpdateVendorRequest(
        @NotBlank String vendorName,
        String legalName,
        @NotNull VendorType vendorType,
        String taxIdentificationNumber,
        @Pattern(regexp = "^(|[0-9A-Z]{15})$") String gstNumber,
        @Pattern(regexp = "^(|[A-Z]{5}[0-9]{4}[A-Z])$") String panNumber,
        @Email String email,
        @Pattern(regexp = "^(|[+0-9()\\-\\s]{7,30})$") String phone,
        @Pattern(regexp = "^(|https?://.+)$") String website,
        String registrationNumber,
        boolean preferredVendor,
        UUID branchId,
        UUID categoryId) {}
