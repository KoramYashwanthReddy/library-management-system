package com.yashwanth.librarymanagement.modules.publisher.dto.response;

import com.yashwanth.librarymanagement.common.enums.Status;
import java.time.Instant;
import java.util.UUID;

public record PublisherResponse(
        UUID id,
        String code,
        String name,
        String registrationNumber,
        String description,
        String email,
        String phoneNumber,
        String website,
        String addressLine1,
        String addressLine2,
        String city,
        String state,
        String country,
        String postalCode,
        String contactPerson,
        String contactEmail,
        String contactPhone,
        String logoUrl,
        Status status,
        boolean deleted,
        Instant createdAt,
        Instant updatedAt,
        String createdBy,
        String updatedBy) {}
