package com.yashwanth.librarymanagement.modules.vendor.dto.request;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record VendorDocumentRequest(@NotBlank String documentName, @NotBlank String documentType,
        @NotBlank String storagePath, LocalDate expiryDate) {}
