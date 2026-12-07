package com.yashwanth.librarymanagement.modules.vendor.dto.response;

import java.time.LocalDate;
import java.util.UUID;

public record VendorDocumentResponse(UUID id, String documentName, String documentType, String storagePath,
        LocalDate uploadedDate, LocalDate expiryDate) {}
